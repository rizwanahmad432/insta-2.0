import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface ReelAuthor {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
}

export interface ReelHashtagItem {
  hashtag: {
    name: string;
  };
}

export interface ReelItem {
  id: string;
  authorId: string;
  videoUrl: string;
  videoPublicId?: string;
  coverUrl?: string | null;
  coverPublicId?: string | null;
  caption?: string | null;
  audioName?: string | null;
  duration?: number | null;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  author: ReelAuthor;
  hashtags?: ReelHashtagItem[];
  _count?: {
    likes: number;
    comments: number;
    views: number;
  };
  isLiked?: boolean;
}

export interface ReelsFeedPage {
  data: ReelItem[];
  total: number;
  page: number;
  limit: number;
}

export const useReelsFeed = () => {
  return useInfiniteQuery<ReelsFeedPage, Error>({
    queryKey: ["reels-feed"],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await api.get(`/reels/feed?page=${pageParam}&limit=5`);
      const pageData: ReelsFeedPage = res.data;
      // Normalize counts
      const normalizedData = (pageData.data || []).map((reel) => ({
        ...reel,
        likesCount: reel._count?.likes ?? reel.likesCount ?? 0,
        commentsCount: reel._count?.comments ?? reel.commentsCount ?? 0,
        viewsCount: reel._count?.views ?? reel.viewsCount ?? 0,
      }));
      return {
        ...pageData,
        data: normalizedData,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const totalPages = Math.ceil(lastPage.total / lastPage.limit);
      if (lastPage.page < totalPages) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    staleTime: 30000,
  });
};
