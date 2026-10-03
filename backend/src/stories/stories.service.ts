import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateStoryDto } from './dto/create-story.dto';
import { StoryQueryDto } from './dto/story-query.dto';

@Injectable()
export class StoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Cron('0 * * * *')
  async deleteExpiredStories() {
    const expired = await this.prisma.story.findMany({
      where: { expiresAt: { lt: new Date() } },
    });

    await Promise.all(
      expired.map((s) =>
        this.cloudinaryService
          .deleteImage(
            s.mediaPublicId,
            s.mediaType === 'VIDEO' ? 'video' : 'image',
          )
          .catch(() => null),
      ),
    );

    await this.prisma.story.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }

  async createStory(
    authorId: string,
    dto: CreateStoryDto,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Media file is required');
    }

    const isVideo = file.mimetype.startsWith('video/');
    const mediaType = isVideo ? 'VIDEO' : 'IMAGE';
    const resourceType = isVideo ? 'video' : 'image';

    const uploadRes = await this.cloudinaryService.uploadMedia(
      file,
      'insta-clone/stories',
      resourceType,
    );

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    return await this.prisma.story.create({
      data: {
        authorId,
        mediaUrl: uploadRes.secure_url || uploadRes.url,
        mediaPublicId: uploadRes.public_id,
        mediaType,
        caption: dto.caption,
        expiresAt,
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
      },
    });
  }

  async createStoryFromPost(userId: string, postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        images: { orderBy: { order: "asc" } },
        author: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatar: true,
            isVerifiedBadge: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException("Post not found");
    }

    if (!post.images || post.images.length === 0) {
      throw new BadRequestException("Post has no media to share to story");
    }

    const firstImage = post.images[0];
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    return await this.prisma.story.create({
      data: {
        authorId: userId,
        mediaUrl: firstImage.url,
        mediaPublicId: firstImage.publicId || "from-post",
        mediaType: "IMAGE",
        caption: post.caption || "Shared post",
        expiresAt,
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
      },
    });
  }

  async getStoriesFeed(currentUserId: string) {
    const follows = await this.prisma.follow.findMany({
      where: {
        followerId: currentUserId,
        status: 'ACCEPTED',
      },
      select: { followingId: true },
    });

    const followingIds = follows.map((f) => f.followingId);
    const authorIds = [currentUserId, ...followingIds];
    const now = new Date();

    const stories = await this.prisma.story.findMany({
      where: {
        authorId: { in: authorIds },
        expiresAt: { gt: now },
      },
      orderBy: { createdAt: 'desc' },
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
        views: {
          where: { viewerId: currentUserId },
          select: { id: true },
        },
      },
    });

    const groupsMap = new Map<
      string,
      {
        author: {
          id: string;
          username: string;
          fullName: string | null;
          avatar: string | null;
          isVerifiedBadge: boolean;
        };
        stories: any[];
        hasUnviewed: boolean;
      }
    >();

    for (const s of stories) {
      if (!groupsMap.has(s.authorId)) {
        groupsMap.set(s.authorId, {
          author: s.author,
          stories: [],
          hasUnviewed: false,
        });
      }

      const group = groupsMap.get(s.authorId)!;
      const isUnviewed = s.authorId !== currentUserId && s.views.length === 0;
      if (isUnviewed) {
        group.hasUnviewed = true;
      }

      const { views, author, ...storyData } = s;
      group.stories.push(storyData);
    }

    const feed = Array.from(groupsMap.values());
    feed.sort((a, b) => {
      if (a.author.id === currentUserId) return -1;
      if (b.author.id === currentUserId) return 1;
      return 0;
    });

    return feed;
  }

  async getMyStories(currentUserId: string) {
    return await this.prisma.story.findMany({
      where: {
        authorId: currentUserId,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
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
        _count: {
          select: { views: true },
        },
      },
    });
  }

  async getStoryById(storyId: string, currentUserId: string) {
    const story = await this.prisma.story.findUnique({
      where: { id: storyId },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatar: true,
            isVerifiedBadge: true,
            isPrivate: true,
          },
        },
      },
    });

    if (!story) {
      throw new NotFoundException('Story not found');
    }

    if (story.expiresAt < new Date()) {
      throw new NotFoundException('Story has expired');
    }

    if (story.authorId !== currentUserId && story.author.isPrivate) {
      const follow = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: story.authorId,
          },
        },
      });

      if (!follow || follow.status !== 'ACCEPTED') {
        throw new ForbiddenException('This account is private');
      }
    }

    if (story.authorId !== currentUserId) {
      await this.prisma.storyView.upsert({
        where: {
          storyId_viewerId: {
            storyId,
            viewerId: currentUserId,
          },
        },
        create: {
          storyId,
          viewerId: currentUserId,
        },
        update: {},
      });
    }

    const { isPrivate, ...authorData } = story.author;
    return {
      ...story,
      author: authorData,
    };
  }

  async deleteStory(storyId: string, currentUserId: string) {
    const story = await this.prisma.story.findUnique({
      where: { id: storyId },
    });

    if (!story) {
      throw new NotFoundException('Story not found');
    }

    if (story.authorId !== currentUserId) {
      throw new ForbiddenException('You can only delete your own stories');
    }

    await this.cloudinaryService
      .deleteImage(
        story.mediaPublicId,
        story.mediaType === 'VIDEO' ? 'video' : 'image',
      )
      .catch(() => null);

    await this.prisma.story.delete({
      where: { id: storyId },
    });

    return { message: 'Story deleted successfully.' };
  }

  async getStoryViewers(
    storyId: string,
    currentUserId: string,
    query: StoryQueryDto,
  ) {
    const story = await this.prisma.story.findUnique({
      where: { id: storyId },
    });

    if (!story) {
      throw new NotFoundException('Story not found');
    }

    if (story.authorId !== currentUserId) {
      throw new ForbiddenException('Only story owner can see viewers');
    }

    const skip = (query.page - 1) * query.limit;

    const [views, total] = await Promise.all([
      this.prisma.storyView.findMany({
        where: { storyId },
        orderBy: { viewedAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          viewer: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
        },
      }),
      this.prisma.storyView.count({
        where: { storyId },
      }),
    ]);

    return {
      data: views.map((v) => ({
        ...v.viewer,
        viewedAt: v.viewedAt,
      })),
      total,
      page: query.page,
      limit: query.limit,
    };
  }
}
