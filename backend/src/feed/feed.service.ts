import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FeedQueryDto } from './dto/feed-query.dto';

@Injectable()
export class FeedService {
  constructor(private readonly prisma: PrismaService) {}

  async getHomeFeed(currentUserId: string, query: FeedQueryDto) {
    const follows = await this.prisma.follow.findMany({
      where: {
        followerId: currentUserId,
        status: 'ACCEPTED',
      },
      select: { followingId: true },
    });

    const followingIds = follows.map((f) => f.followingId);
    const authorIds = [currentUserId, ...followingIds];

    const skip = (query.page - 1) * query.limit;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: {
          authorId: { in: authorIds },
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
          images: {
            take: 1,
            orderBy: { order: 'asc' },
            select: { id: true, url: true, publicId: true, order: true },
          },
          _count: {
            select: { likes: true, comments: true },
          },
        },
      }),
      this.prisma.post.count({
        where: {
          authorId: { in: authorIds },
          isArchived: false,
        },
      }),
    ]);

    const postIds = posts.map((p) => p.id);

    const [userLikes, userSaved] = await Promise.all([
      this.prisma.like.findMany({
        where: {
          userId: currentUserId,
          postId: { in: postIds },
        },
        select: { postId: true },
      }),
      this.prisma.savedPost.findMany({
        where: {
          userId: currentUserId,
          postId: { in: postIds },
        },
        select: { postId: true },
      }),
    ]);

    const likedPostIds = new Set(
      userLikes.map((l) => l.postId).filter(Boolean) as string[],
    );
    const savedPostIds = new Set(userSaved.map((s) => s.postId));

    const data = posts.map((post) => ({
      ...post,
      isLiked: likedPostIds.has(post.id),
      isSaved: savedPostIds.has(post.id),
    }));

    const hasMore = query.page * query.limit < total;

    return {
      data,
      total,
      page: query.page,
      limit: query.limit,
      hasMore,
    };
  }

  async getExploreFeed(query: FeedQueryDto) {
    const skip = (query.page - 1) * query.limit;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: { isArchived: false },
        orderBy: [
          { likesCount: 'desc' },
          { commentsCount: 'desc' },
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
          images: {
            take: 1,
            orderBy: { order: 'asc' },
            select: { id: true, url: true, publicId: true, order: true },
          },
          _count: {
            select: { likes: true, comments: true },
          },
        },
      }),
      this.prisma.post.count({
        where: { isArchived: false },
      }),
    ]);

    return {
      data: posts,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getReelsFeed(query: FeedQueryDto) {
    const skip = (query.page - 1) * query.limit;

    const [reels, total] = await Promise.all([
      this.prisma.reel.findMany({
        where: { isArchived: false },
        orderBy: [
          { viewsCount: 'desc' },
          { likesCount: 'desc' },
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

  async getSuggestedUsers(currentUserId: string) {
    const follows = await this.prisma.follow.findMany({
      where: { followerId: currentUserId },
      select: { followingId: true },
    });

    const excludedIds = [currentUserId, ...follows.map((f) => f.followingId)];

    return await this.prisma.user.findMany({
      where: {
        id: { notIn: excludedIds },
        isPrivate: false,
      },
      orderBy: { followersCount: 'desc' },
      take: 10,
      select: {
        id: true,
        username: true,
        fullName: true,
        avatar: true,
        isVerifiedBadge: true,
        followersCount: true,
      },
    });
  }

  async getStoriesBar(currentUserId: string) {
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
          avatar: string | null;
          isVerifiedBadge: boolean;
        };
        stories: {
          id: string;
          mediaUrl: string;
          mediaType: string;
          expiresAt: Date;
        }[];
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

      group.stories.push({
        id: s.id,
        mediaUrl: s.mediaUrl,
        mediaType: s.mediaType,
        expiresAt: s.expiresAt,
      });
    }

    const feed = Array.from(groupsMap.values());
    feed.sort((a, b) => {
      if (a.author.id === currentUserId) return -1;
      if (b.author.id === currentUserId) return 1;
      return 0;
    });

    return feed;
  }
}
