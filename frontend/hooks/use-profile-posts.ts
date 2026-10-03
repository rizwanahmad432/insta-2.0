import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { ExplorePost } from "./use-explore";

export interface ProfilePostsResponse {
  data: ExplorePost[];
  total: number;
  page: number;
  limit: number;
  hasMore?: boolean;
}

export const useProfilePosts = (userId?: string | null) => {
  return useInfiniteQuery<ProfilePostsResponse, Error>({
    queryKey: ["profile-posts", userId],
    queryFn: async ({ pageParam = 1 }) => {
      if (!userId) {
        return { data: [], total: 0, page: 1, limit: 12 };
      }
      const res = await api.get(`/posts/user/${userId}?page=${pageParam}&limit=12`);
      const responseData = res.data;
      if (Array.isArray(responseData)) {
        return {
          data: responseData,
          total: responseData.length,
          page: typeof pageParam === "number" ? pageParam : 1,
          limit: 12,
        };
      }
      return responseData;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage) return undefined;
      const hasMore =
        typeof lastPage.hasMore === "boolean"
          ? lastPage.hasMore
          : allPages.length * (lastPage.limit || 12) < (lastPage.total || 0);
      return hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: !!userId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};
