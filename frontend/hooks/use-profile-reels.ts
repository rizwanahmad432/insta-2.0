import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { ReelItem } from "./use-explore-reels";

export interface ProfileReelsResponse {
  data: ReelItem[];
  total: number;
  page: number;
  limit: number;
  hasMore?: boolean;
}

export const useProfileReels = (userId: string) => {
  return useInfiniteQuery<ProfileReelsResponse, Error>({
    queryKey: ["profile-reels", userId],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await api.get(`/reels/user/${userId}?page=${pageParam}&limit=12`);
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
    enabled: !!userId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};
