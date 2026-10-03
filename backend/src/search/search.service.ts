import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchUsers(q: string, page: number = 1, limit: number = 20) {
    const cleanQ = q.trim();
    if (!cleanQ) {
      return { data: [], total: 0, page, limit };
    }

    const where = {
      OR: [
        { username: { contains: cleanQ, mode: 'insensitive' as const } },
        { fullName: { contains: cleanQ, mode: 'insensitive' as const } },
      ],
    };

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { followersCount: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          username: true,
          fullName: true,
          avatar: true,
          isVerifiedBadge: true,
          followersCount: true,
          isPrivate: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      total,
      page,
      limit,
    };
  }

  async searchPosts(q: string, page: number = 1, limit: number = 20) {
    const cleanQ = q.trim().replace(/^#/, '');
    if (!cleanQ) {
      return { data: [], total: 0, page, limit };
    }

    const where = {
      isArchived: false,
      OR: [
        { caption: { contains: cleanQ, mode: 'insensitive' as const } },
        {
          hashtags: {
            some: {
              hashtag: {
                name: { contains: cleanQ.toLowerCase(), mode: 'insensitive' as const },
              },
            },
          },
        },
      ],
    };

    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        orderBy: { likesCount: 'desc' },
        skip,
        take: limit,
        include: {
          images: {
            take: 1,
            orderBy: { order: 'asc' },
          },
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
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      data: posts,
      total,
      page,
      limit,
    };
  }

  async searchReels(q: string, page: number = 1, limit: number = 20) {
    const cleanQ = q.trim();
    if (!cleanQ) {
      return { data: [], total: 0, page, limit };
    }

    const where = {
      isArchived: false,
      caption: { contains: cleanQ, mode: 'insensitive' as const },
    };

    const skip = (page - 1) * limit;

    const [reels, total] = await Promise.all([
      this.prisma.reel.findMany({
        where,
        orderBy: [{ viewsCount: 'desc' }, { likesCount: 'desc' }],
        skip,
        take: limit,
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
      }),
      this.prisma.reel.count({ where }),
    ]);

    return {
      data: reels,
      total,
      page,
      limit,
    };
  }

  async searchHashtags(q: string, page: number = 1, limit: number = 20) {
    const cleanQ = q.trim().replace(/^#/, '').toLowerCase();
    if (!cleanQ) {
      return { data: [], total: 0, page, limit };
    }

    const where = {
      name: { contains: cleanQ, mode: 'insensitive' as const },
    };

    const skip = (page - 1) * limit;

    const [hashtags, total] = await Promise.all([
      this.prisma.hashtag.findMany({
        where,
        orderBy: {
          posts: {
            _count: 'desc',
          },
        },
        skip,
        take: limit,
        include: {
          _count: {
            select: { posts: true },
          },
        },
      }),
      this.prisma.hashtag.count({ where }),
    ]);

    return {
      data: hashtags.map((h) => ({
        id: h.id,
        name: h.name,
        postsCount: h._count.posts,
      })),
      total,
      page,
      limit,
    };
  }

  async searchAll(q: string, limit: number = 5) {
    const cleanQ = q.trim();

    const [users, posts, hashtags, reels] = await Promise.all([
      this.searchUsers(cleanQ, 1, limit),
      this.searchPosts(cleanQ, 1, limit),
      this.searchHashtags(cleanQ, 1, limit),
      this.searchReels(cleanQ, 1, limit),
    ]);

    return {
      users: { data: users.data, total: users.total },
      posts: { data: posts.data, total: posts.total },
      hashtags: { data: hashtags.data, total: hashtags.total },
      reels: { data: reels.data, total: reels.total },
    };
  }
}
