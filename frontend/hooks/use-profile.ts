import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface UserProfile {
  id: string;
  username: string;
  fullName?: string | null;
  bio?: string | null;
  avatar?: string | null;
  website?: string | null;
  isPrivate?: boolean;
  isVerifiedBadge?: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  createdAt: string;
  hasStory?: boolean;
}

export const useProfile = (username: string) => {
  const cleanUsername = username?.replace(/^@/, "");

  return useQuery<UserProfile, Error>({
    queryKey: ["profile", cleanUsername],
    queryFn: async () => {
      const res = await api.get(`/users/${encodeURIComponent(cleanUsername)}`);
      return res.data;
    },
    staleTime: 60000,
    enabled: !!cleanUsername,
  });
};
