import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MessageQueryDto } from './dto/message-query.dto';

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async isParticipant(
    conversationId: string,
    userId: string,
  ): Promise<boolean> {
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
    });
    return !!participant;
  }

  async getOrCreateConversation(currentUserId: string, participantId: string) {
    if (currentUserId === participantId) {
      throw new BadRequestException(
        'Cannot start conversation with yourself',
      );
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: participantId },
    });

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: currentUserId } } },
          { participants: { some: { userId: participantId } } },
        ],
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                fullName: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (existing) {
      return {
        id: existing.id,
        createdAt: existing.createdAt,
        participants: existing.participants.map((p) => ({
          user: p.user,
        })),
      };
    }

    const conversation = await this.prisma.$transaction(async (tx) => {
      return await tx.conversation.create({
        data: {
          participants: {
            create: [
              { userId: currentUserId },
              { userId: participantId },
            ],
          },
        },
        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  fullName: true,
                  avatar: true,
                },
              },
            },
          },
        },
      });
    });

    return {
      id: conversation.id,
      createdAt: conversation.createdAt,
      participants: conversation.participants.map((p) => ({
        user: p.user,
      })),
    };
  }

  async getConversations(currentUserId: string) {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        participants: {
          some: { userId: currentUserId },
        },
      },
      orderBy: [{ lastMessageAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        participants: {
          where: {
            userId: { not: currentUserId },
          },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                fullName: true,
                avatar: true,
              },
            },
          },
        },
        _count: {
          select: {
            messages: {
              where: {
                senderId: { not: currentUserId },
                isRead: false,
              },
            },
          },
        },
      },
    });

    return conversations.map((conv) => ({
      id: conv.id,
      lastMessage: conv.lastMessage,
      lastMessageAt: conv.lastMessageAt,
      otherUser: conv.participants[0]?.user ?? null,
      unreadCount: conv._count.messages,
    }));
  }

  async getMessages(
    conversationId: string,
    currentUserId: string,
    query: MessageQueryDto,
  ) {
    const isParticipant = await this.isParticipant(
      conversationId,
      currentUserId,
    );
    if (!isParticipant) {
      throw new ForbiddenException(
        'You are not a participant of this conversation',
      );
    }

    await this.prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: currentUserId },
        isRead: false,
      },
      data: { isRead: true },
    });

    const skip = (query.page - 1) * query.limit;

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: 'asc' },
        skip,
        take: query.limit,
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      }),
      this.prisma.message.count({ where: { conversationId } }),
    ]);

    return {
      data: messages,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async createMessage(data: {
    conversationId: string;
    senderId: string;
    content: string;
  }) {
    const isParticipant = await this.isParticipant(
      data.conversationId,
      data.senderId,
    );
    if (!isParticipant) {
      throw new ForbiddenException(
        'You are not a participant of this conversation',
      );
    }

    const now = new Date();
    const lastMessage =
      data.content.length > 100
        ? data.content.slice(0, 100)
        : data.content;

    return await this.prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: {
          conversationId: data.conversationId,
          senderId: data.senderId,
          content: data.content,
        },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      });

      await tx.conversation.update({
        where: { id: data.conversationId },
        data: {
          lastMessage,
          lastMessageAt: now,
        },
      });

      return message;
    });
  }
}
