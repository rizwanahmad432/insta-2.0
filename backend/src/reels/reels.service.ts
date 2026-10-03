import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateReelDto } from './dto/create-reel.dto';
import { UpdateReelDto } from './dto/update-reel.dto';
import { ReelQueryDto } from './dto/reel-query.dto';

@Injectable()
export class ReelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly jwtService: JwtService,
  ) {}

  extractOptionalUserId(authHeader: string | undefined): string | null {
    if (!authHeader?.startsWith('Bearer ')) return null;
    try {
      const token = authHeader.replace('Bearer ', '');
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET,
      });
      return payload.sub ?? null;
    } catch {
      return null;
    }
  }

  private extractHashtags(
    caption: string | undefined,
    provided: string[] | undefined,
  ): string[] {
    const fromCaption = caption
      ? [...caption.matchAll(/#(\w+)/g)].map((m) => m[1])
      : [];
    const fromProvided = (provided ?? []).map((h) => h.replace(/^#/, ''));
    const all = [...fromCaption, ...fromProvided];
    return [...new Set(all.map((h) => h.toLowerCase().trim()))].filter(
      (h) => h.length > 0 && h.length <= 50,
    );
  }

  async createReel(
    authorId: string,
    dto: CreateReelDto,
    files: {
      video?: Express.Multer.File[];
      cover?: Express.Multer.File[];
    },
  ) {
    const videoFile = files.video?.[0];
    if (!videoFile) {
      throw new BadRequestException('Video file is required');
    }
    const coverFile = files.cover?.[0];

    const [videoRes, coverRes] = await Promise.all([
      this.cloudinaryService.uploadMedia(
        videoFile,
        'insta-clone/reels',
        'video',
      ),
      coverFile
        ? this.cloudinaryService.uploadMedia(
            coverFile,
            'insta-clone/reels/covers',
            'image',
          )
        : Promise.resolve(null),
    ]);

    const hashtags = this.extractHashtags(dto.caption, dto.hashtags);
    const duration = videoRes.duration ? Math.round(videoRes.duration) : null;

    return await this.prisma.$transaction(async (tx) => {
      const reel = await tx.reel.create({
        data: {
          authorId,
          videoUrl: videoRes.secure_url || videoRes.url,
          videoPublicId: videoRes.public_id,
          coverUrl: coverRes ? coverRes.secure_url || coverRes.url : null,
          coverPublicId: coverRes ? coverRes.public_id : null,
          caption: dto.caption,
          audioName: dto.audioName,
          duration,
        },
      });

      if (hashtags.length > 0) {
        const hashtagRecords = await Promise.all(
          hashtags.map((name) =>
            tx.hashtag.upsert({
              where: { name },
              create: { name },
              update: {},
            }),
          ),
        );

        await tx.reelHashtag.createMany({
          data: hashtagRecords.map((h) => ({
            reelId: reel.id,
            hashtagId: h.id,
          })),
        });
      }

      return await tx.reel.findUnique({
        where: { id: reel.id },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
          hashtags: {
            select: {
              hashtag: {
                select: { name: true },
              },
            },
          },
          _count: {
            select: { likes: true, comments: true, views: true },
          },
        },
      });
    });
  }

  async getFeed(query: ReelQueryDto) {
    const skip = (query.page - 1) * query.limit;

    const [reels, total] = await Promise.all([
      this.prisma.reel.findMany({
        where: { isArchived: false },
        orderBy: [
          { likesCount: 'desc' },
          { viewsCount: 'desc' },
          { createdAt: 'desc' },
        ],
        skip,
        take: query.limit,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
          hashtags: {
            select: {
              hashtag: {
                select: { name: true },
              },
            },
          },
          _count: {
            select: { likes: true, comments: true, views: true },
          },
        },
      }),
      this.prisma.reel.count({
        where: { isArchived: false },
      }),
    ]);

    return {
      data: reels,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getMyReels(currentUserId: string, query: ReelQueryDto) {
    const skip = (query.page - 1) * query.limit;

    const [reels, total] = await Promise.all([
      this.prisma.reel.findMany({
        where: {
          authorId: currentUserId,
          isArchived: false,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
          hashtags: {
            select: {
              hashtag: {
                select: { name: true },
              },
            },
          },
          _count: {
            select: { likes: true, comments: true, views: true },
          },
        },
      }),
      this.prisma.reel.count({
        where: {
          authorId: currentUserId,
          isArchived: false,
        },
      }),
    ]);

    return {
      data: reels,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getUserReels(userId: string, query: ReelQueryDto) {
    const skip = (query.page - 1) * query.limit;

    const [reels, total] = await Promise.all([
      this.prisma.reel.findMany({
        where: {
          authorId: userId,
          isArchived: false,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
          hashtags: {
            select: {
              hashtag: {
                select: { name: true },
              },
            },
          },
          _count: {
            select: { likes: true, comments: true, views: true },
          },
        },
      }),
      this.prisma.reel.count({
        where: {
          authorId: userId,
          isArchived: false,
        },
      }),
    ]);

    return {
      data: reels,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getReelById(reelId: string, authHeader: string | undefined) {
    const reel = await this.prisma.reel.findUnique({
      where: { id: reelId },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatar: true,
            isVerifiedBadge: true,
          },
        },
        hashtags: {
          select: {
            hashtag: {
              select: { name: true },
            },
          },
        },
        _count: {
          select: { likes: true, comments: true, views: true },
        },
      },
    });

    if (!reel || reel.isArchived) {
      throw new NotFoundException('Reel not found');
    }

    const viewerId = this.extractOptionalUserId(authHeader);
    if (viewerId) {
      const existingView = await this.prisma.reelView.findUnique({
        where: {
          reelId_viewerId: {
            reelId,
            viewerId,
          },
        },
      });

      if (!existingView) {
        await this.prisma.reelView.create({
          data: {
            reelId,
            viewerId,
          },
        });

        const updated = await this.prisma.reel.update({
          where: { id: reelId },
          data: { viewsCount: { increment: 1 } },
        });
        reel.viewsCount = updated.viewsCount;
      }
    }

    return reel;
  }

  async recordView(reelId: string, authHeader: string | undefined) {
    const reel = await this.prisma.reel.findUnique({
      where: { id: reelId },
    });

    if (!reel || reel.isArchived) {
      throw new NotFoundException('Reel not found');
    }

    const viewerId = this.extractOptionalUserId(authHeader);

    if (viewerId) {
      const existingView = await this.prisma.reelView.findUnique({
        where: {
          reelId_viewerId: {
            reelId,
            viewerId,
          },
        },
      });

      if (!existingView) {
        await this.prisma.reelView.create({
          data: {
            reelId,
            viewerId,
          },
        });

        const updated = await this.prisma.reel.update({
          where: { id: reelId },
          data: { viewsCount: { increment: 1 } },
          select: { viewsCount: true },
        });
        return { viewsCount: updated.viewsCount };
      }

      return { viewsCount: reel.viewsCount };
    }

    const updated = await this.prisma.reel.update({
      where: { id: reelId },
      data: { viewsCount: { increment: 1 } },
      select: { viewsCount: true },
    });

    return { viewsCount: updated.viewsCount };
  }

  async updateReel(
    reelId: string,
    currentUserId: string,
    dto: UpdateReelDto,
  ) {
    const reel = await this.prisma.reel.findUnique({
      where: { id: reelId },
    });

    if (!reel || reel.isArchived) {
      throw new NotFoundException('Reel not found');
    }

    if (reel.authorId !== currentUserId) {
      throw new ForbiddenException('You can only edit your own reels');
    }

    return await this.prisma.reel.update({
      where: { id: reelId },
      data: {
        ...(dto.caption !== undefined && { caption: dto.caption }),
        ...(dto.audioName !== undefined && { audioName: dto.audioName }),
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatar: true,
            isVerifiedBadge: true,
          },
        },
        hashtags: {
          select: {
            hashtag: {
              select: { name: true },
            },
          },
        },
        _count: {
          select: { likes: true, comments: true, views: true },
        },
      },
    });
  }

  async deleteReel(reelId: string, currentUserId: string) {
    const reel = await this.prisma.reel.findUnique({
      where: { id: reelId },
    });

    if (!reel) {
      throw new NotFoundException('Reel not found');
    }

    if (reel.authorId !== currentUserId) {
      throw new ForbiddenException('You can only delete your own reels');
    }

    await Promise.all([
      this.cloudinaryService
        .deleteImage(reel.videoPublicId, 'video')
        .catch(() => null),
      reel.coverPublicId
        ? this.cloudinaryService
            .deleteImage(reel.coverPublicId, 'image')
            .catch(() => null)
        : Promise.resolve(),
    ]);

    await this.prisma.reel.delete({
      where: { id: reelId },
    });

    return { message: 'Reel deleted successfully.' };
  }
}
