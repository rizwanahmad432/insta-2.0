import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { FollowQueryDto } from './dto/follow-query.dto';

const userPublicSelect = {
  id: true,
  username: true,
  fullName: true,
  avatar: true,
  isVerifiedBadge: true,
};

@Injectable()
export class FollowService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async follow(currentUserId: string, targetUserId: string) {
    if (currentUserId === targetUserId) {
      throw new BadRequestException('You cannot follow yourself');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: targetUserId,
        },
      },
    });

    if (existing) {
      if (existing.status === 'ACCEPTED') {
        throw new BadRequestException('Already following');
      }
      throw new BadRequestException('Follow request already sent');
    }

    if (targetUser.isPrivate) {
      await this.prisma.follow.create({
        data: {
          followerId: currentUserId,
          followingId: targetUserId,
          status: 'PENDING',
        },
      });
      await this.notificationsService.createNotification({
        recipientId: targetUserId,
        senderId: currentUserId,
        type: NotificationType.FOLLOW_REQUEST,
      });
      return { message: 'Follow request sent.' };
    }

    await this.prisma.$transaction([
      this.prisma.follow.create({
        data: {
          followerId: currentUserId,
          followingId: targetUserId,
          status: 'ACCEPTED',
        },
      }),
      this.prisma.user.update({
        where: { id: targetUserId },
        data: { followersCount: { increment: 1 } },
      }),
      this.prisma.user.update({
        where: { id: currentUserId },
        data: { followingCount: { increment: 1 } },
      }),
    ]);

    await this.notificationsService.createNotification({
      recipientId: targetUserId,
      senderId: currentUserId,
      type: NotificationType.FOLLOW,
    });

    return { message: 'Followed successfully.' };
  }

  async unfollow(currentUserId: string, targetUserId: string) {
    const record = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: targetUserId,
        },
      },
    });

    if (!record) {
      throw new NotFoundException('Not following this user');
    }

    const wasAccepted = record.status === 'ACCEPTED';

    if (wasAccepted) {
      await this.prisma.$transaction([
        this.prisma.follow.delete({
          where: {
            followerId_followingId: {
              followerId: currentUserId,
              followingId: targetUserId,
            },
          },
        }),
        this.prisma.user.update({
          where: { id: targetUserId },
          data: { followersCount: { decrement: 1 } },
        }),
        this.prisma.user.update({
          where: { id: currentUserId },
          data: { followingCount: { increment: 1 } },
        }),
      ]);
    } else {
      await this.prisma.follow.delete({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: targetUserId,
          },
        },
      });
    }

    return { message: 'Unfollowed successfully.' };
  }

  async acceptRequest(currentUserId: string, requesterId: string) {
    const record = await this.prisma.follow.findFirst({
      where: {
        followerId: requesterId,
        followingId: currentUserId,
        status: 'PENDING',
      },
    });

    if (!record) {
      throw new NotFoundException('No pending request found');
    }

    await this.prisma.$transaction([
      this.prisma.follow.update({
        where: { id: record.id },
        data: { status: 'ACCEPTED' },
      }),
      this.prisma.user.update({
        where: { id: currentUserId },
        data: { followersCount: { increment: 1 } },
      }),
      this.prisma.user.update({
        where: { id: requesterId },
        data: { followingCount: { increment: 1 } },
      }),
    ]);

    await this.notificationsService.createNotification({
      recipientId: requesterId,
      senderId: currentUserId,
      type: NotificationType.FOLLOW_ACCEPT,
    });

    return { message: 'Follow request accepted.' };
  }

  async rejectRequest(currentUserId: string, requesterId: string) {
    const record = await this.prisma.follow.findFirst({
      where: {
        followerId: requesterId,
        followingId: currentUserId,
        status: 'PENDING',
      },
    });

    if (!record) {
      throw new NotFoundException('No pending request found');
    }

    await this.prisma.follow.delete({ where: { id: record.id } });

    return { message: 'Follow request rejected.' };
  }

  async removeFollower(currentUserId: string, followerUserId: string) {
    const record = await this.prisma.follow.findFirst({
      where: {
        followerId: followerUserId,
        followingId: currentUserId,
        status: 'ACCEPTED',
      },
    });

    if (!record) {
      throw new NotFoundException('This user is not your follower');
    }

    await this.prisma.$transaction([
      this.prisma.follow.delete({ where: { id: record.id } }),
      this.prisma.user.update({
        where: { id: currentUserId },
        data: { followersCount: { decrement: 1 } },
      }),
      this.prisma.user.update({
        where: { id: followerUserId },
        data: { followingCount: { decrement: 1 } },
      }),
    ]);

    return { message: 'Follower removed successfully.' };
  }

  async getPendingRequests(currentUserId: string, query: FollowQueryDto) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [records, total] = await this.prisma.$transaction([
      this.prisma.follow.findMany({
        where: { followingId: currentUserId, status: 'PENDING' },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { follower: { select: userPublicSelect } },
      }),
      this.prisma.follow.count({
        where: { followingId: currentUserId, status: 'PENDING' },
      }),
    ]);

    return {
      data: records.map((r) => r.follower),
      total,
      page,
      limit,
    };
  }

  async getFollowStatus(currentUserId: string, targetUserId: string) {
    const [outgoing, incoming] = await this.prisma.$transaction([
      this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: targetUserId,
          },
        },
      }),
      this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: targetUserId,
            followingId: currentUserId,
          },
        },
      }),
    ]);

    return {
      isFollowing: !!outgoing,
      followStatus: outgoing ? outgoing.status : null,
      isFollowedBy: !!incoming && incoming.status === 'ACCEPTED',
    };
  }

  async getFollowers(targetUserId: string, query: FollowQueryDto) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [records, total] = await this.prisma.$transaction([
      this.prisma.follow.findMany({
        where: { followingId: targetUserId, status: 'ACCEPTED' },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { follower: { select: userPublicSelect } },
      }),
      this.prisma.follow.count({
        where: { followingId: targetUserId, status: 'ACCEPTED' },
      }),
    ]);

    return {
      data: records.map((r) => r.follower),
      total,
      page,
      limit,
    };
  }

  async getFollowing(targetUserId: string, query: FollowQueryDto) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [records, total] = await this.prisma.$transaction([
      this.prisma.follow.findMany({
        where: { followerId: targetUserId, status: 'ACCEPTED' },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { following: { select: userPublicSelect } },
      }),
      this.prisma.follow.count({
        where: { followerId: targetUserId, status: 'ACCEPTED' },
      }),
    ]);

    return {
      data: records.map((r) => r.following),
      total,
      page,
      limit,
    };
  }
}
