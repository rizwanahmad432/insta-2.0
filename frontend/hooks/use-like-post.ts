import { useMutation, useQueryClient, InfiniteData } from "@tanstack/react-query";
import api from "@/lib/axios";
import { FeedResponse } from "./use-feed";

export const useLikePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const res = await api.post("/likes", {
        targetType: "post",
        targetId: postId,
      });
      return res.data;
    },
    onMutate: async (postId: string) => {
      await queryClient.cancelQueries({ queryKey: ["feed"] });

      const previous = queryClient.getQueryData<InfiniteData<FeedResponse>>(["feed"]);

      if (previous) {
        queryClient.setQueryData<InfiniteData<FeedResponse>>(["feed"], {
          ...previous,
          pages: previous.pages.map((page) => ({
            ...page,
            data: page.data.map((post) => {
              if (post.id === postId) {
                const isCurrentlyLiked = !!post.isLiked;
                return {
                  ...post,
                  isLiked: !isCurrentlyLiked,
                  likesCount: isCurrentlyLiked
                    ? Math.max(0, post.likesCount - 1)
                    : post.likesCount + 1,
                };
              }
              return post;
            }),
          })),
        });
      }

      return { previous };
    },
    onError: (_err, _postId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["feed"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
};
