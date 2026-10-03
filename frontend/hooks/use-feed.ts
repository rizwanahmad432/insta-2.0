import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface PostAuthor {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
}

export interface PostImage {
  id: string;
  url: string;
  publicId?: string;
  order: number;
}

export interface PostCommentPreview {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar?: string | null;
  };
}

export interface PostItem {
  id: string;
  authorId: string;
  caption?: string | null;
  location?: string | null;
  createdAt: string;
  likesCount: number;
  commentsCount: number;
  author: PostAuthor;
  images: PostImage[];
  isLiked?: boolean;
  isSaved?: boolean;
  comments?: PostCommentPreview[];
}

export interface FeedResponse {
  data: PostItem[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export const useFeed = () => {
  return useInfiniteQuery<FeedResponse, Error>({
    queryKey: ["feed"],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await api.get(`/feed?page=${pageParam}&limit=12`);
      return res.data;
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.hasMore) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};
