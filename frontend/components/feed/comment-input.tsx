"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { AvatarFallback } from "@/components/shared/avatar-fallback";
import { useAuthStore } from "@/store/auth.store";
import { useAddComment } from "@/hooks/use-add-comment";
import { toast } from "sonner";

export interface CommentInputProps {
  postId: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onCommentAdded?: (content: string) => void;
}

export const CommentInput: React.FC<CommentInputProps> = ({
  postId,
  inputRef,
  onCommentAdded,
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const [content, setContent] = useState("");
  const addCommentMutation = useAddComment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || addCommentMutation.isPending) return;

    const trimmed = content.trim();
    try {
      await addCommentMutation.mutateAsync({
        postId,
        content: trimmed,
      });

      setContent("");
      if (onCommentAdded) onCommentAdded(trimmed);
      toast.success("Comment posted!");
    } catch {
      toast.error("Failed to post comment.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2.5 px-3 pb-3 pt-1 border-t border-border"
    >
      {/* Current User Avatar (24px) */}
      <AvatarFallback
        src={currentUser?.avatar ?? null}
        username={currentUser?.username || "You"}
        size={24}
      />

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add a comment..."
        className="flex-1 bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none border-none py-1"
      />

      {/* Post button with AnimatePresence */}
      <AnimatePresence>
        {content.trim().length > 0 && (
          <motion.button
            type="submit"
            disabled={addCommentMutation.isPending}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.15 }}
            className="text-sm font-semibold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity focus:outline-none cursor-pointer shrink-0 disabled:opacity-50"
          >
            {addCommentMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin text-pink-500" />
            ) : (
              "Post"
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </form>
  );
};
