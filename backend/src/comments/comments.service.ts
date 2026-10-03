import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateCommentDto, CreateCommentQueryDto } from './dto/create-comment.dto';
import { CommentQueryDto, ReplyQueryDto } from './dto/comment-query.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async createComment(
    userId: string,
    dto: CreateCommentDto,
    query: CreateCommentQueryDto,
  ) {
    const { postId, reelId } = query;

    if (!postId && !reelId) {
      throw new BadRequestException('Either postId or reelId must be provided');
    }

    let postAuthorId: string | undefined;
    let reelAuthorId: string | undefined;
    let parentCommentUserId: string | undefined;

    if (postId) {
      const post = await this.prisma.post.findUnique({
        where: { id: postId },
      });
      if (!post || post.isArchived) {
        throw new NotFoundException('Post not found');
      }
      postAuthorId = post.authorId;
    }

    if (reelId) {
      const reel = await this.prisma.reel.findUnique({
        where: { id: reelId },
      });
      if (!reel || reel.isArchived) {
        throw new NotFoundException('Reel not found');
      }
      reelAuthorId = reel.authorId;
    }

    if (dto.parentId) {
      const parent = await this.prisma.comment.findUnique({
        where: { id: dto.parentId },
      });

      if (!parent) {
        throw new NotFoundException('Parent comment not found');
      }

      if (postId && parent.postId !== postId) {
        throw new BadRequestException(
          'Parent comment does not belong to this post',
        );
      }

      if (reelId && parent.reelId !== reelId) {
        throw new BadRequestException(
          'Parent comment does not belong to this reel',
        );
      }
      parentCommentUserId = parent.userId;
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const comment = await tx.comment.create({
        data: {
          userId,
          content: dto.content,
          postId: postId ?? null,
          reelId: reelId ?? null,
          parentId: dto.parentId ?? null,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
        },
      });

      if (!dto.parentId) {
        if (postId) {
          await tx.post.update({
            where: { id: postId },
            data: { commentsCount: { increment: 1 } },
          });
        } else if (reelId) {
          await tx.reel.update({
            where: { id: reelId },
            data: { commentsCount: { increment: 1 } },
          });
        }
      }

      return {
        id: comment.id,
        content: comment.content,
        createdAt: comment.createdAt,
        user: comment.user,
        likesCount: comment.likesCount,
        parentId: comment.parentId,
      };
    });

    if (dto.parentId && parentCommentUserId) {
      await this.notificationsService.createNotification({
        recipientId: parentCommentUserId,
        senderId: userId,
        type: NotificationType.REPLY_COMMENT,
        commentId: dto.parentId,
      });
    } else if (postId && postAuthorId) {
      await this.notificationsService.createNotification({
        recipientId: postAuthorId,
        senderId: userId,
        type: NotificationType.COMMENT_POST,
        postId,
        commentId: result.id,
      });
    } else if (reelId && reelAuthorId) {
      await this.notificationsService.createNotification({
        recipientId: reelAuthorId,
        senderId: userId,
        type: NotificationType.COMMENT_REEL,
        reelId,
        commentId: result.id,
      });
    }

    return result;
  }

  async getComments(query: CommentQueryDto) {
    const { postId, reelId, page, limit } = query;

    if (!postId && !reelId) {
      throw new BadRequestException('Either postId or reelId must be provided');
    }

    const where = postId
      ? { postId, parentId: null }
      : { reelId, parentId: null };

    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      this.prisma.comment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
          _count: {
            select: { replies: true, likes: true },
          },
        },
      }),
      this.prisma.comment.count({ where }),
    ]);

    return {
      data: comments,
      total,
      page,
      limit,
    };
  }

  async getReplies(commentId: string, query: ReplyQueryDto) {
    const parent = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!parent) {
      throw new NotFoundException('Comment not found');
    }

    const skip = (query.page - 1) * query.limit;

    const [replies, total] = await Promise.all([
      this.prisma.comment.findMany({
        where: { parentId: commentId },
        orderBy: { createdAt: 'asc' },
        skip,
        take: query.limit,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatar: true,
              isVerifiedBadge: true,
            },
          },
          _count: {
            select: { likes: true },
          },
        },
      }),
      this.prisma.comment.count({
        where: { parentId: commentId },
      }),
    ]);

    return {
      data: replies,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async deleteComment(commentId: string, currentUserId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        post: { select: { authorId: true } },
        reel: { select: { authorId: true } },
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    const isCommentAuthor = comment.userId === currentUserId;
    const isPostAuthor = comment.post?.authorId === currentUserId;
    const isReelAuthor = comment.reel?.authorId === currentUserId;

    if (!isCommentAuthor && !isPostAuthor && !isReelAuthor) {
      throw new ForbiddenException('You cannot delete this comment');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.comment.delete({
        where: { id: commentId },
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
    });

    return { message: 'Comment deleted successfully.' };
  }

  async updateComment(
    commentId: string,
    currentUserId: string,
    dto: UpdateCommentDto,
  ) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== currentUserId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    return await this.prisma.comment.update({
      where: { id: commentId },
      data: { content: dto.content },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            isVerifiedBadge: true,
          },
        },
      },
    });
  }
}
