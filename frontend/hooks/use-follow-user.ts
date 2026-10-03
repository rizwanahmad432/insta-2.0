import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { SuggestedUser } from "./use-suggested-users";

export const useFollowUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      const res = await api.post(`/follow/${userId}`);
      return res.data;
    },
    onMutate: async (userId: string) => {
      await queryClient.cancelQueries({ queryKey: ["suggested-users"] });

      const previous = queryClient.getQueryData<SuggestedUser[]>(["suggested-users"]);

      if (previous) {
        queryClient.setQueryData<SuggestedUser[]>(
          ["suggested-users"],
          previous.map((user) =>
            user.id === userId
              ? { ...user, isFollowing: !user.isFollowing }
              : user
          )
        );
      }

      return { previous };
    },
    onError: (_err, _userId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["suggested-users"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["suggested-users"] });
    },
  });
};
