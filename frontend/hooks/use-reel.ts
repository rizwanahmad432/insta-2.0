import { useQuery, useMutation, useQueryClient, InfiniteData } from "@tanstack/react-query";
import api from "@/lib/axios";
import { ReelItem, ReelsFeedPage } from "./use-reels-feed";

export const useReel = (reelId: string) => {
  return useQuery<ReelItem, Error>({
    queryKey: ["reel-detail", reelId],
    queryFn: async () => {
      const res = await api.get(`/reels/${reelId}`);
      const reel = res.data;
      return {
        ...reel,
        likesCount: reel._count?.likes ?? reel.likesCount ?? 0,
        commentsCount: reel._count?.comments ?? reel.commentsCount ?? 0,
        viewsCount: reel._count?.views ?? reel.viewsCount ?? 0,
      };
    },
    enabled: !!reelId,
    staleTime: 30000,
  });
};

export const useLikeReel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reelId: string) => {
      const res = await api.post("/likes", {
        targetType: "reel",
        targetId: reelId,
      });
      return res.data; // { liked: boolean }
    },
    onMutate: async (reelId: string) => {
      await queryClient.cancelQueries({ queryKey: ["reels-feed"] });
      await queryClient.cancelQueries({ queryKey: ["reel-detail", reelId] });

      const prevFeed = queryClient.getQueryData<InfiniteData<ReelsFeedPage>>(["reels-feed"]);
      const prevReel = queryClient.getQueryData<ReelItem>(["reel-detail", reelId]);

      // Optimistically update reels feed
      if (prevFeed) {
        queryClient.setQueryData<InfiniteData<ReelsFeedPage>>(["reels-feed"], {
          ...prevFeed,
          pages: prevFeed.pages.map((page) => ({
            ...page,
            data: page.data.map((r) => {
              if (r.id === reelId) {
                const isCurrentlyLiked = !!r.isLiked;
                return {
                  ...r,
                  isLiked: !isCurrentlyLiked,
                  likesCount: isCurrentlyLiked
                    ? Math.max(0, r.likesCount - 1)
                    : r.likesCount + 1,
                };
              }
              return r;
            }),
          })),
        });
      }

      // Optimistically update single reel
      if (prevReel) {
        const isCurrentlyLiked = !!prevReel.isLiked;
        queryClient.setQueryData<ReelItem>(["reel-detail", reelId], {
          ...prevReel,
          isLiked: !isCurrentlyLiked,
          likesCount: isCurrentlyLiked
            ? Math.max(0, prevReel.likesCount - 1)
            : prevReel.likesCount + 1,
        });
      }

      return { prevFeed, prevReel };
    },
    onError: (_err, reelId, context) => {
      if (context?.prevFeed) {
        queryClient.setQueryData(["reels-feed"], context.prevFeed);
      }
      if (context?.prevReel) {
        queryClient.setQueryData(["reel-detail", reelId], context.prevReel);
      }
    },
    onSettled: (_data, _err, reelId) => {
      queryClient.invalidateQueries({ queryKey: ["reels-feed"] });
      queryClient.invalidateQueries({ queryKey: ["reel-detail", reelId] });
    },
  });
};

export const useRecordReelView = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reelId: string) => {
      const res = await api.post(`/reels/${reelId}/view`);
      return res.data;
    },
    onSuccess: (data, reelId) => {
      // If backend returns updated viewsCount
      if (data?.viewsCount !== undefined) {
        queryClient.setQueryData<ReelItem>(["reel-detail", reelId], (prev) => {
          if (!prev) return prev;
          return { ...prev, viewsCount: data.viewsCount };
        });
      }
    },
  });
};
