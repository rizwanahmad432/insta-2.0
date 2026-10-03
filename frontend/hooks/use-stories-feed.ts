import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface StoryAuthor {
  id: string;
  username: string;
  avatar: string | null;
  isVerifiedBadge?: boolean;
}

export interface StoryMediaItem {
  id: string;
  mediaUrl: string;
  mediaType: "IMAGE" | "VIDEO" | string;
  expiresAt: string | Date;
  caption?: string | null;
  createdAt?: string;
}

export interface StoryGroup {
  author: StoryAuthor;
  stories: StoryMediaItem[];
  hasUnviewed: boolean;
}

export const useStoriesFeed = () => {
  return useQuery<StoryGroup[], Error>({
    queryKey: ["stories-feed"],
    queryFn: async () => {
      const res = await api.get("/feed/stories");
      return res.data;
    },
    staleTime: 60000,
  });
};
