import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationQueryDto } from './dto/notification-query.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createNotification(data: {
    recipientId: string;
    senderId: string;
    type: NotificationType;
    postId?: string;
    reelId?: string;
    commentId?: string;
    storyId?: string;
  }): Promise<void> {
    if (data.recipientId === data.senderId) return;

    try {
      await this.prisma.notification.create({ data });
    } catch {}
  }

  async getNotifications(
    currentUserId: string,
    query: NotificationQueryDto,
  ) {
    const where: any = { recipientId: currentUserId };
    if (query.unreadOnly) {
      where.isRead = false;
    }

    const skip = (query.page - 1) * query.limit;

    const [notifications, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          sender: {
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
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({
        where: { recipientId: currentUserId, isRead: false },
      }),
    ]);

    return {
      data: notifications,
      total,
      page: query.page,
      limit: query.limit,
      unreadCount,
    };
  }

  async getUnreadCount(currentUserId: string) {
    const unreadCount = await this.prisma.notification.count({
      where: { recipientId: currentUserId, isRead: false },
    });

    return { unreadCount };
  }

  async markAsRead(id: string, currentUserId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.recipientId !== currentUserId) {
      throw new ForbiddenException(
        'You can only update your own notifications',
      );
    }

    await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    return { message: 'Notification marked as read.' };
  }

  async markAllAsRead(currentUserId: string) {
    await this.prisma.notification.updateMany({
      where: { recipientId: currentUserId, isRead: false },
      data: { isRead: true },
    });

    return { message: 'All notifications marked as read.' };
  }

  async deleteNotification(id: string, currentUserId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.recipientId !== currentUserId) {
      throw new ForbiddenException(
        'You can only delete your own notifications',
      );
    }

    await this.prisma.notification.delete({
      where: { id },
    });

    return { message: 'Notification deleted.' };
  }
}
