import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface FollowStatusResponse {
  isFollowing: boolean;
  followStatus: "ACCEPTED" | "PENDING" | null;
  isFollowedBy: boolean;
}

export const useFollowStatus = (userId?: string) => {
  return useQuery<FollowStatusResponse, Error>({
    queryKey: ["follow-status", userId],
    queryFn: async () => {
      const res = await api.get(`/follow/status/${userId}`);
      return res.data;
    },
    enabled: !!userId,
    staleTime: 15000,
  });
};
