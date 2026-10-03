import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface AddCommentParams {
  postId: string;
  content: string;
}

export const useAddComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, content }: AddCommentParams) => {
      const res = await api.post(`/comments?postId=${postId}`, { content });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
};
