import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface SuggestedUser {
  id: string;
  username: string;
  fullName: string | null;
  avatar: string | null;
  isVerifiedBadge?: boolean;
  followersCount: number;
  isFollowing?: boolean;
}

export const useSuggestedUsers = () => {
  return useQuery<SuggestedUser[], Error>({
    queryKey: ["suggested-users"],
    queryFn: async () => {
      const res = await api.get("/feed/suggested");
      return res.data;
    },
    staleTime: 300000,
  });
};
