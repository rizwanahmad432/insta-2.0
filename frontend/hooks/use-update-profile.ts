import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/auth.store";
import { toast } from "sonner";

export interface UpdateProfileInput {
  fullName?: string;
  username?: string;
  bio?: string;
  website?: string;
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  const profileMutation = useMutation({
    mutationFn: async (data: UpdateProfileInput) => {
      const res = await api.patch("/users/me", data);
      return res.data;
    },
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile updated successfully!");
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || "Failed to update profile");
    },
  });

  const privacyMutation = useMutation({
    mutationFn: async (isPrivate: boolean) => {
      const res = await api.patch("/users/me/privacy", { isPrivate });
      return res.data;
    },
    onSuccess: (data) => {
      updateUser({ isPrivate: data.isPrivate });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success(data.isPrivate ? "Account is now private" : "Account is now public");
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || "Failed to update privacy");
    },
  });

  return {
    updateProfile: profileMutation.mutateAsync,
    isUpdating: profileMutation.isPending,
    updatePrivacy: privacyMutation.mutateAsync,
    isUpdatingPrivacy: privacyMutation.isPending,
  };
};
