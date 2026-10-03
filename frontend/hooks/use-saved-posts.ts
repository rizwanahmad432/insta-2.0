import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { ExplorePost } from "./use-explore";

export interface SavedPostsResponse {
  data: ExplorePost[];
  total: number;
  page: number;
  limit: number;
  hasMore?: boolean;
}

export const useSavedPosts = () => {
  return useInfiniteQuery<SavedPostsResponse, Error>({
    queryKey: ["saved-posts"],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await api.get(`/posts/saved?page=${pageParam}&limit=12`);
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
    staleTime: 30000,
  });
};
