"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const editProfileSchema = z.object({
  fullName: z.string().min(1, "Name is required").max(50),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username too long")
    .regex(/^[a-zA-Z0-9_.]+$/, "Only letters, numbers, dots, underscores"),
  bio: z.string().max(150, "Bio too long").optional().or(z.literal("")),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
});

type EditProfileFormData = z.infer<typeof editProfileSchema>;

export function EditProfileForm() {
  const { user, updateUser } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      username: user?.username ?? "",
      bio: user?.bio ?? "",
      website: user?.website ?? "",
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: EditProfileFormData) => {
      const response = await api.patch("/users/me", {
        fullName: data.fullName || undefined,
        username: data.username || undefined,
        bio: data.bio || undefined,
        website: data.website || undefined,
      });
      return response.data;
    },
    onSuccess: (updatedUser) => {
      // Update Zustand store
      updateUser(updatedUser);
      // Invalidate profile queries
      queryClient.invalidateQueries({
        queryKey: ["profile"],
      });
      queryClient.invalidateQueries({
        queryKey: ["profile", updatedUser.username],
      });
      toast.success("Profile updated successfully!");
      // Navigate to updated profile
      router.push(`/profile/${updatedUser.username}`);
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      const message =
        err?.response?.data?.message || "Failed to update profile";
      toast.error(message);
    },
  });

  const onSubmit = (data: EditProfileFormData) => {
    updateMutation.mutate(data);
  };

  const bioValue = form.watch("bio") ?? "";
  const isLoading = updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* Full Name */}
      <div className="space-y-2">
        <Label
          htmlFor="fullName"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Full Name
        </Label>
        <Input
          id="fullName"
          placeholder="Your full name"
          className={cn(
            "h-11 rounded-xl bg-muted border border-input text-foreground placeholder:text-muted-foreground focus:border-primary",
            "focus:ring-2 focus:ring-primary/20",
            form.formState.errors.fullName && "border-red-500 focus:border-red-500"
          )}
          {...form.register("fullName")}
        />
        {form.formState.errors.fullName && (
          <p className="text-xs text-red-400">
            {form.formState.errors.fullName.message}
          </p>
        )}
      </div>

      {/* Username */}
      <div className="space-y-2">
        <Label
          htmlFor="username"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Username
        </Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">
            @
          </span>
          <Input
            id="username"
            placeholder="username"
            className={cn(
              "h-11 rounded-xl pl-7 bg-muted border border-input text-foreground placeholder:text-muted-foreground focus:border-primary",
              "focus:ring-2 focus:ring-primary/20",
              form.formState.errors.username && "border-red-500"
            )}
            {...form.register("username")}
          />
        </div>
        {form.formState.errors.username && (
          <p className="text-xs text-red-400">
            {form.formState.errors.username.message}
          </p>
        )}
      </div>

      {/* Bio */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label
            htmlFor="bio"
            className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Bio
          </Label>
          <span
            className={cn(
              "text-xs",
              bioValue.length > 140 ? "text-red-400" : "text-muted-foreground"
            )}
          >
            {bioValue.length}/150
          </span>
        </div>
        <Textarea
          id="bio"
          placeholder="Tell people a little about yourself"
          rows={3}
          className={cn(
            "rounded-xl resize-none bg-muted border border-input text-foreground placeholder:text-muted-foreground focus:border-primary",
            "focus:ring-2 focus:ring-primary/20",
            form.formState.errors.bio && "border-red-500"
          )}
          {...form.register("bio")}
        />
        {form.formState.errors.bio && (
          <p className="text-xs text-red-400">
            {form.formState.errors.bio.message}
          </p>
        )}
      </div>

      {/* Website */}
      <div className="space-y-2">
        <Label
          htmlFor="website"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Website
        </Label>
        <Input
          id="website"
          placeholder="https://yourwebsite.com"
          className={cn(
            "h-11 rounded-xl bg-muted border border-input text-foreground placeholder:text-muted-foreground focus:border-primary",
            "focus:ring-2 focus:ring-primary/20",
            form.formState.errors.website && "border-red-500"
          )}
          {...form.register("website")}
        />
        {form.formState.errors.website && (
          <p className="text-xs text-red-400">
            {form.formState.errors.website.message}
          </p>
        )}
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-11 rounded-xl border border-input text-foreground hover:bg-muted cursor-pointer"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-1 h-11 rounded-xl bg-gradient-to-r from-pink-500 via-red-500 to-orange-400 text-white font-semibold hover:opacity-90 hover:shadow-lg hover:shadow-pink-500/25 transition-all duration-200 disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>
    </form>
  );
}
