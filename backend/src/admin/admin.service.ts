import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { AdminQueryDto } from './dto/admin-query.dto';
import {
  CreateReportDto,
  ReviewReportDto,
} from './dto/report.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async createReport(reporterId: string, dto: CreateReportDto) {
    if (dto.targetType === 'USER' && dto.targetId === reporterId) {
      throw new BadRequestException('Cannot report yourself');
    }

    if (dto.targetType === 'POST') {
      const post = await this.prisma.post.findUnique({
        where: { id: dto.targetId },
      });
      if (!post) throw new NotFoundException('Post not found');
    } else if (dto.targetType === 'REEL') {
      const reel = await this.prisma.reel.findUnique({
        where: { id: dto.targetId },
      });
      if (!reel) throw new NotFoundException('Reel not found');
    } else if (dto.targetType === 'COMMENT') {
      const comment = await this.prisma.comment.findUnique({
        where: { id: dto.targetId },
      });
      if (!comment) throw new NotFoundException('Comment not found');
    } else if (dto.targetType === 'USER') {
      const user = await this.prisma.user.findUnique({
        where: { id: dto.targetId },
      });
      if (!user) throw new NotFoundException('User not found');
    } else if (dto.targetType === 'STORY') {
      const story = await this.prisma.story.findUnique({
        where: { id: dto.targetId },
      });
      if (!story) throw new NotFoundException('Story not found');
    }

    await this.prisma.report.create({
      data: {
        reporterId,
        targetType: dto.targetType,
        targetId: dto.targetId,
        reason: dto.reason,
        description: dto.description,
      },
    });

    return { message: 'Report submitted successfully.' };
  }

  async getDashboard() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      newUsersToday,
      totalPosts,
      totalReels,
      totalReports,
      pendingReports,
      bannedUsers,
      totalStories,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
      this.prisma.post.count(),
      this.prisma.reel.count(),
      this.prisma.report.count(),
      this.prisma.report.count({ where: { status: 'PENDING' } }),
      this.prisma.user.count({ where: { isBanned: true } }),
      this.prisma.story.count(),
    ]);

    return {
      totalUsers,
      newUsersToday,
      totalPosts,
      totalReels,
      totalReports,
      pendingReports,
      bannedUsers,
      totalStories,
    };
  }

  async getUsers(query: AdminQueryDto) {
    const where: any = {};
    if (query.search?.trim()) {
      const s = query.search.trim();
      where.OR = [
        { username: { contains: s, mode: 'insensitive' } },
        { email: { contains: s, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        select: {
          id: true,
          email: true,
          username: true,
          fullName: true,
          avatar: true,
          role: true,
          isVerified: true,
          isBanned: true,
          isVerifiedBadge: true,
          followersCount: true,
          postsCount: true,
          createdAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        fullName: true,
        bio: true,
        avatar: true,
        website: true,
        role: true,
        isPrivate: true,
        isVerified: true,
        isBanned: true,
        isVerifiedBadge: true,
        followersCount: true,
        followingCount: true,
        postsCount: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            posts: true,
            followers: true,
            following: true,
            reportsMade: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const reportsReceived = await this.prisma.report.count({
      where: { targetType: 'USER', targetId: userId },
    });

    const { _count, ...rest } = user;

    return {
      ...rest,
      counts: {
        posts: _count.posts,
        followers: _count.followers,
        following: _count.following,
        reportsMade: _count.reportsMade,
        reportsReceived,
      },
    };
  }

  async banUser(userId: string, isBanned: boolean) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === Role.ADMIN) {
      throw new BadRequestException('Cannot ban an admin');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isBanned,
        refreshToken: isBanned ? null : undefined,
      },
    });

    return { message: isBanned ? 'User banned.' : 'User unbanned.' };
  }

  async verifyBadge(userId: string, isVerifiedBadge: boolean) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { isVerifiedBadge },
    });

    return { message: 'Verified badge updated.' };
  }

  async updateRole(userId: string, role: Role) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    return { message: 'Role updated.' };
  }

  async deleteUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === Role.ADMIN) {
      throw new BadRequestException('Cannot delete an admin');
    }

    if (user.avatar) {
      try {
        const segments = user.avatar.split('/');
        const filenameWithExt = segments[segments.length - 1];
        const filename = filenameWithExt.split('.')[0];
        const folder = segments[segments.length - 2];
        const publicId = `${folder}/${filename}`;
        await this.cloudinary.deleteImage(publicId);
      } catch {}
    }

    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'User deleted.' };
  }

  async getReports(query: AdminQueryDto) {
    const where: any = {};
    if (query.status) {
      where.status = query.status;
    }

    const skip = (query.page - 1) * query.limit;

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          reporter: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      }),
      this.prisma.report.count({ where }),
    ]);

    return {
      data: reports,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getReportById(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return report;
  }

  async reviewReport(
    reportId: string,
    reviewerId: string,
    dto: ReviewReportDto,
  ) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    if (report.status !== 'PENDING') {
      throw new BadRequestException('Report already reviewed');
    }

    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.report.update({
        where: { id: reportId },
        data: {
          status: dto.takeAction ? 'ACTION_TAKEN' : dto.status,
          reviewedById: reviewerId,
          reviewedAt: now,
        },
      });

      if (dto.takeAction) {
        if (report.targetType === 'POST') {
          await tx.post.update({
            where: { id: report.targetId },
            data: { isArchived: true },
          });
        } else if (report.targetType === 'REEL') {
          await tx.reel.update({
            where: { id: report.targetId },
            data: { isArchived: true },
          });
        } else if (report.targetType === 'USER') {
          await tx.user.update({
            where: { id: report.targetId },
            data: {
              isBanned: true,
              refreshToken: null,
            },
          });
        } else if (report.targetType === 'COMMENT') {
          const comment = await tx.comment.findUnique({
            where: { id: report.targetId },
          });
          if (comment) {
            await tx.comment.delete({
              where: { id: report.targetId },
            });
            if (!comment.parentId) {
              if (comment.postId) {
                await tx.post.update({
                  where: { id: comment.postId },
                  data: { commentsCount: { decrement: 1 } },
                });
              } else if (comment.reelId) {
                await tx.reel.update({
                  where: { id: comment.reelId },
                  data: { commentsCount: { decrement: 1 } },
                });
              }
            }
          }
        } else if (report.targetType === 'STORY') {
          const story = await tx.story.findUnique({
            where: { id: report.targetId },
          });
          if (story) {
            await tx.story.delete({
              where: { id: report.targetId },
            });
            try {
              await this.cloudinary.deleteImage(
                story.mediaPublicId,
                story.mediaType === 'VIDEO' ? 'video' : 'image',
              );
            } catch {}
          }
        }
      }
    });

    return { message: 'Report reviewed.' };
  }

  async getContentPosts(query: AdminQueryDto) {
    const where: any = {};
    if (query.search?.trim()) {
      where.caption = {
        contains: query.search.trim(),
        mode: 'insensitive',
      };
    }

    const skip = (query.page - 1) * query.limit;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          images: {
            select: {
              id: true,
              url: true,
              order: true,
            },
          },
        },
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      data: posts,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async deleteContent(type: string, id: string) {
    if (type === 'post') {
      const post = await this.prisma.post.findUnique({
        where: { id },
        include: { images: true },
      });
      if (!post) throw new NotFoundException('Post not found');

      for (const img of post.images) {
        try {
          await this.cloudinary.deleteImage(img.publicId);
        } catch {}
      }

      await this.prisma.post.delete({ where: { id } });
      return { message: 'Content deleted.' };
    }

    if (type === 'reel') {
      const reel = await this.prisma.reel.findUnique({ where: { id } });
      if (!reel) throw new NotFoundException('Reel not found');

      try {
        await this.cloudinary.deleteImage(reel.videoPublicId, 'video');
      } catch {}

      if (reel.coverPublicId) {
        try {
          await this.cloudinary.deleteImage(reel.coverPublicId);
        } catch {}
      }

      await this.prisma.reel.delete({ where: { id } });
      return { message: 'Content deleted.' };
    }

    if (type === 'comment') {
      const comment = await this.prisma.comment.findUnique({ where: { id } });
      if (!comment) throw new NotFoundException('Comment not found');

      await this.prisma.$transaction(async (tx) => {
        await tx.comment.delete({ where: { id } });
        if (!comment.parentId) {
          if (comment.postId) {
            await tx.post.update({
              where: { id: comment.postId },
              data: { commentsCount: { decrement: 1 } },
            });
          } else if (comment.reelId) {
            await tx.reel.update({
              where: { id: comment.reelId },
              data: { commentsCount: { decrement: 1 } },
            });
          }
        }
      });

      return { message: 'Content deleted.' };
    }

    if (type === 'story') {
      const story = await this.prisma.story.findUnique({ where: { id } });
      if (!story) throw new NotFoundException('Story not found');

      try {
        await this.cloudinary.deleteImage(
          story.mediaPublicId,
          story.mediaType === 'VIDEO' ? 'video' : 'image',
        );
      } catch {}

      await this.prisma.story.delete({ where: { id } });
      return { message: 'Content deleted.' };
    }

    throw new BadRequestException('Invalid content type');
  }

  async getAnalytics() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      userGrowth,
      postVolume,
      reelVolume,
      topPosts,
      topUsers,
      reportStats,
    ] = await Promise.all([
      this.prisma.$queryRaw<{ date: string; count: number }[]>`
        SELECT TO_CHAR("createdAt", 'YYYY-MM-DD') as date, COUNT(*)::int as count
        FROM "User"
        WHERE "createdAt" >= ${thirtyDaysAgo}
        GROUP BY TO_CHAR("createdAt", 'YYYY-MM-DD')
        ORDER BY date ASC
      `,
      this.prisma.$queryRaw<{ date: string; count: number }[]>`
        SELECT TO_CHAR("createdAt", 'YYYY-MM-DD') as date, COUNT(*)::int as count
        FROM "Post"
        WHERE "createdAt" >= ${thirtyDaysAgo}
        GROUP BY TO_CHAR("createdAt", 'YYYY-MM-DD')
        ORDER BY date ASC
      `,
      this.prisma.$queryRaw<{ date: string; count: number }[]>`
        SELECT TO_CHAR("createdAt", 'YYYY-MM-DD') as date, COUNT(*)::int as count
        FROM "Reel"
        WHERE "createdAt" >= ${thirtyDaysAgo}
        GROUP BY TO_CHAR("createdAt", 'YYYY-MM-DD')
        ORDER BY date ASC
      `,
      this.prisma.post.findMany({
        take: 10,
        orderBy: { likesCount: 'desc' },
        select: {
          id: true,
          caption: true,
          likesCount: true,
          commentsCount: true,
          author: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      }),
      this.prisma.user.findMany({
        take: 10,
        orderBy: { followersCount: 'desc' },
        select: {
          id: true,
          username: true,
          fullName: true,
          avatar: true,
          followersCount: true,
        },
      }),
      this.prisma.report.groupBy({
        by: ['reason'],
        _count: { id: true },
      }),
    ]);

    return {
      userGrowth,
      postVolume,
      reelVolume,
      topPosts,
      topUsers,
      reportStats: reportStats.map((r) => ({
        reason: r.reason,
        count: r._count.id,
      })),
    };
  }
}
