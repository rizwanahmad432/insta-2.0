"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDeletePost } from "@/hooks/use-delete-post";

interface DeletePostDialogProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  onDeleted?: () => void;
}

export const DeletePostDialog: React.FC<DeletePostDialogProps> = ({
  isOpen,
  onClose,
  postId,
  onDeleted,
}) => {
  const { mutateAsync: deletePost, isPending } = useDeletePost();

  const handleDelete = async () => {
    try {
      await deletePost(postId);
      onClose();
      if (onDeleted) onDeleted();
    } catch {
      // Handled by hook toast
    }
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
          <div className="p-6 space-y-1.5">
            <h3 className="text-base font-bold text-foreground">Delete post?</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Are you sure you want to delete this post? This action cannot be undone.
            </p>
          </div>

          <div className="flex flex-col">
            <button
              type="button"
              disabled={isPending}
              onClick={handleDelete}
              className="py-3.5 text-sm font-bold text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isPending ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={onClose}
              className="py-3.5 text-sm font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
