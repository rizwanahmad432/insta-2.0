import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface PostDetailAuthor {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
}

export interface PostDetailImage {
  id: string;
  url: string;
  publicId?: string;
  order: number;
}

export interface PostDetailHashtag {
  hashtag: {
    name: string;
  };
}

export interface PostDetail {
  id: string;
  authorId: string;
  caption?: string | null;
  location?: string | null;
  createdAt: string;
  author: PostDetailAuthor;
  images: PostDetailImage[];
  hashtags?: PostDetailHashtag[];
  _count?: {
    likes: number;
    comments: number;
  };
  likesCount?: number;
  commentsCount?: number;
  isLiked?: boolean;
  isSaved?: boolean;
}

export const usePostDetail = (postId: string) => {
  return useQuery<PostDetail, Error>({
    queryKey: ["post-detail", postId],
    queryFn: async () => {
      const res = await api.get(`/posts/${postId}`);
      const post = res.data;
      return {
        ...post,
        likesCount: post._count?.likes ?? post.likesCount ?? 0,
        commentsCount: post._count?.comments ?? post.commentsCount ?? 0,
      };
    },
    enabled: !!postId,
    staleTime: 30000,
  });
};
