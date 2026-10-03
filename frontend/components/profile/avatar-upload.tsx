"use client";

import React, { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth.store";
import { toast } from "sonner";
import api from "@/lib/axios";
import { Camera, Loader2 } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function AvatarUpload() {
  const { user, updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await api.post("/users/me/avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data;
    },
    onSuccess: (data) => {
      updateUser({ avatar: data.avatar });
      queryClient.invalidateQueries({
        queryKey: ["profile"],
      });
      toast.success("Profile photo updated!");
      if (preview) {
        URL.revokeObjectURL(preview);
        setPreview(null);
      }
    },
    onError: () => {
      toast.error("Failed to upload photo");
      if (preview) {
        URL.revokeObjectURL(preview);
        setPreview(null);
      }
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG, WebP allowed");
      return;
    }

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    // Preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    // Upload immediately
    uploadMutation.mutate(file);
  };

  const avatarSrc = preview ?? user?.avatar ?? null;
  const isLoading = uploadMutation.isPending;

  return (
    <div className="relative select-none">
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isLoading}
        className="relative group cursor-pointer focus:outline-none rounded-full"
      >
        {/* Avatar Circle */}
        <div className="w-24 h-24 rounded-full overflow-hidden ring-2 ring-border ring-offset-2 ring-offset-background bg-muted">
          {avatarSrc ? (
            <Image
              src={avatarSrc}
              alt={user?.username ?? "avatar"}
              width={96}
              height={96}
              className="object-cover w-full h-full"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
              <span className="text-white text-2xl font-bold">
                {user?.username?.[0]?.toUpperCase() || "U"}
              </span>
            </div>
          )}
        </div>

        {/* Hover / Loading Overlay */}
        <div
          className={cn(
            "absolute inset-0 rounded-full bg-black/60 flex flex-col items-center justify-center gap-1 transition-opacity duration-200",
            isLoading ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          )}
        >
          {isLoading ? (
            <Loader2 size={20} className="text-white animate-spin" />
          ) : (
            <>
              <Camera size={18} className="text-white" />
              <span className="text-white text-[10px] font-semibold">
                Change
              </span>
            </>
          )}
        </div>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}

// Retain backwards-compatible modal for profile-header
export interface AvatarUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasCurrentAvatar?: boolean;
}

export const AvatarUploadModal: React.FC<AvatarUploadModalProps> = ({
  isOpen,
  onClose,
  hasCurrentAvatar = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { updateUser } = useAuthStore();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await api.post("/users/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
    onSuccess: (data) => {
      updateUser({ avatar: data.avatar });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile photo updated!");
      onClose();
    },
    onError: () => {
      toast.error("Failed to upload photo");
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG, WebP allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    uploadMutation.mutate(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative z-10 w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl overflow-hidden divide-y divide-border text-center"
        >
          <div className="py-6 px-4">
            <h3 className="text-base font-bold text-foreground">
              Change Profile Photo
            </h3>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={uploadMutation.isPending}
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3.5 text-sm font-bold text-[#0095F6] hover:bg-muted transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {uploadMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <span>Upload Photo</span>
            )}
          </button>

          {hasCurrentAvatar && (
            <button
              type="button"
              disabled={uploadMutation.isPending}
              onClick={onClose}
              className="w-full py-3.5 text-sm font-bold text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}

          <button
            type="button"
            disabled={uploadMutation.isPending}
            onClick={onClose}
            className="w-full py-3.5 text-sm font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
