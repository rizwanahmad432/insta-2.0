import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { ExplorePost } from "./use-explore";

export interface HashtagPostsResponse {
  data: ExplorePost[];
  total: number;
  page: number;
  limit: number;
  hasMore?: boolean;
}

export const useHashtagPosts = (tag: string) => {
  const cleanTag = tag.replace(/^#/, "");

  return useInfiniteQuery<HashtagPostsResponse, Error>({
    queryKey: ["hashtag-posts", cleanTag],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await api.get(`/hashtags/${encodeURIComponent(cleanTag)}/posts?page=${pageParam}&limit=21`);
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
    enabled: cleanTag.length > 0,
    staleTime: 60000,
  });
};
