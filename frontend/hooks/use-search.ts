import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { ExplorePost } from "./use-explore";
import { ReelItem } from "./use-explore-reels";

export interface SearchUser {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
  followersCount: number;
  isPrivate?: boolean;
  isFollowing?: boolean;
}

export interface SearchHashtag {
  id: string;
  name: string;
  postsCount: number;
}

export interface SearchAllResult {
  users: { data: SearchUser[]; total: number };
  posts: { data: ExplorePost[]; total: number };
  hashtags: { data: SearchHashtag[]; total: number };
  reels: { data: ReelItem[]; total: number };
}

export interface SearchPaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export type SearchTabType = "all" | "users" | "posts" | "hashtags" | "reels";

export const useSearch = (query: string, type: SearchTabType) => {
  const cleanQuery = query.trim();

  return useQuery({
    queryKey: ["search", type, cleanQuery],
    queryFn: async () => {
      if (type === "all") {
        const res = await api.get<SearchAllResult>(`/search/all?q=${encodeURIComponent(cleanQuery)}&limit=6`);
        return res.data;
      }
      const res = await api.get(`/search/${type}?q=${encodeURIComponent(cleanQuery)}&page=1&limit=24`);
      return res.data;
    },
    enabled: cleanQuery.length > 0,
    staleTime: 30000,
  });
};
