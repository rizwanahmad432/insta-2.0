import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { LikeQueryDto, LikeTargetDto } from './dto/like.dto';

@Injectable()
export class LikesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async toggleLike(userId: string, dto: LikeTargetDto) {
    if (dto.targetType === 'post') {
      const post = await this.prisma.post.findUnique({
        where: { id: dto.targetId },
      });

      if (!post || post.isArchived) {
        throw new NotFoundException('Post not found');
      }

      const existingLike = await this.prisma.like.findUnique({
        where: {
          userId_postId: {
            userId,
            postId: dto.targetId,
          },
        },
      });

      const result = await this.prisma.$transaction(async (tx) => {
        if (existingLike) {
          await tx.like.delete({
            where: {
              userId_postId: {
                userId,
                postId: dto.targetId,
              },
            },
          });
          await tx.post.update({
            where: { id: dto.targetId },
            data: { likesCount: { decrement: 1 } },
          });
          return { liked: false };
        }

        await tx.like.create({
          data: {
            userId,
            postId: dto.targetId,
          },
        });
        await tx.post.update({
          where: { id: dto.targetId },
          data: { likesCount: { increment: 1 } },
        });
        return { liked: true };
      });

      if (result.liked) {
        await this.notificationsService.createNotification({
          recipientId: post.authorId,
          senderId: userId,
          type: NotificationType.LIKE_POST,
          postId: dto.targetId,
        });
      }

      return result;
    }

    if (dto.targetType === 'reel') {
      const reel = await this.prisma.reel.findUnique({
        where: { id: dto.targetId },
      });

      if (!reel || reel.isArchived) {
        throw new NotFoundException('Reel not found');
      }

      const existingLike = await this.prisma.like.findUnique({
        where: {
          userId_reelId: {
            userId,
            reelId: dto.targetId,
          },
        },
      });

      const result = await this.prisma.$transaction(async (tx) => {
        if (existingLike) {
          await tx.like.delete({
            where: {
              userId_reelId: {
                userId,
                reelId: dto.targetId,
              },
            },
          });
          await tx.reel.update({
            where: { id: dto.targetId },
            data: { likesCount: { decrement: 1 } },
          });
          return { liked: false };
        }

        await tx.like.create({
          data: {
            userId,
            reelId: dto.targetId,
          },
        });
        await tx.reel.update({
          where: { id: dto.targetId },
          data: { likesCount: { increment: 1 } },
        });
        return { liked: true };
      });

      if (result.liked) {
        await this.notificationsService.createNotification({
          recipientId: reel.authorId,
          senderId: userId,
          type: NotificationType.LIKE_REEL,
          reelId: dto.targetId,
        });
      }

      return result;
    }

    if (dto.targetType === 'comment') {
      const comment = await this.prisma.comment.findUnique({
        where: { id: dto.targetId },
      });

      if (!comment) {
        throw new NotFoundException('Comment not found');
      }

      const existingLike = await this.prisma.like.findUnique({
        where: {
          userId_commentId: {
            userId,
            commentId: dto.targetId,
          },
        },
      });

      const result = await this.prisma.$transaction(async (tx) => {
        if (existingLike) {
          await tx.like.delete({
            where: {
              userId_commentId: {
                userId,
                commentId: dto.targetId,
              },
            },
          });
          await tx.comment.update({
            where: { id: dto.targetId },
            data: { likesCount: { decrement: 1 } },
          });
          return { liked: false };
        }

        await tx.like.create({
          data: {
            userId,
            commentId: dto.targetId,
          },
        });
        await tx.comment.update({
          where: { id: dto.targetId },
          data: { likesCount: { increment: 1 } },
        });
        return { liked: true };
      });

      if (result.liked) {
        await this.notificationsService.createNotification({
          recipientId: comment.userId,
          senderId: userId,
          type: NotificationType.LIKE_COMMENT,
          commentId: dto.targetId,
        });
      }

      return result;
    }

    throw new BadRequestException('Invalid target type');
  }

  async getLikes(
    targetType: string,
    targetId: string,
    query: LikeQueryDto,
  ) {
    if (!['post', 'reel', 'comment'].includes(targetType)) {
      throw new BadRequestException('Invalid target type');
    }

    const where =
      targetType === 'post'
        ? { postId: targetId }
        : targetType === 'reel'
          ? { reelId: targetId }
          : { commentId: targetId };

    const skip = (query.page - 1) * query.limit;

    const [likes, total] = await Promise.all([
      this.prisma.like.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          user: {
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
      this.prisma.like.count({ where }),
    ]);

    return {
      data: likes.map((l) => ({
        ...l.user,
        likedAt: l.createdAt,
      })),
      total,
      page: query.page,
      limit: query.limit,
    };
  }
}
