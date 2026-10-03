import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { toast } from "sonner";

export interface CreatePostInput {
  images: File[];
  caption?: string;
  location?: string;
  hashtags?: string[];
}

export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePostInput) => {
      const formData = new FormData();

      // Append all images with field name 'images'
      data.images.forEach((file) => {
        formData.append("images", file);
      });

      if (data.caption) {
        formData.append("caption", data.caption);
      }

      if (data.location) {
        formData.append("location", data.location);
      }

      if (data.hashtags && data.hashtags.length > 0) {
        formData.append("hashtags", JSON.stringify(data.hashtags));
      }

      const res = await api.post("/posts", formData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["explore"] });
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Post shared successfully!");
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || "Failed to share post");
    },
  });
};
