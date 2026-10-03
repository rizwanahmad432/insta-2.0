import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface ReelAuthor {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
}

export interface ReelItem {
  id: string;
  caption?: string | null;
  videoUrl: string;
  coverUrl?: string | null;
  duration?: number | null;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  author: ReelAuthor;
}

export interface ReelsResponse {
  data: ReelItem[];
  total: number;
  page: number;
  limit: number;
}

export const useExploreReels = () => {
  return useQuery<ReelsResponse, Error>({
    queryKey: ["explore-reels"],
    queryFn: async () => {
      const res = await api.get("/reels/feed?page=1&limit=10");
      return res.data;
    },
    staleTime: 60000,
  });
};
