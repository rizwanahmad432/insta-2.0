import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface ExploreAuthor {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
}

export interface ExploreImage {
  id: string;
  url: string;
  publicId?: string;
  order: number;
}

export interface ExplorePost {
  id: string;
  caption?: string | null;
  location?: string | null;
  createdAt: string;
  likesCount: number;
  commentsCount: number;
  author: ExploreAuthor;
  images: ExploreImage[];
  isLiked?: boolean;
  isSaved?: boolean;
}

export interface ExploreResponse {
  data: ExplorePost[];
  total: number;
  page: number;
  limit: number;
  hasMore?: boolean;
}

export const useExplore = () => {
  return useInfiniteQuery<ExploreResponse, Error>({
    queryKey: ["explore"],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await api.get(`/feed/explore?page=${pageParam}&limit=21`);
      return res.data;
    },
    getNextPageParam: (lastPage, allPages) => {
      const hasMore =
        typeof lastPage.hasMore === "boolean"
          ? lastPage.hasMore
          : allPages.length * lastPage.limit < lastPage.total;
      return hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 60000,
  });
};
