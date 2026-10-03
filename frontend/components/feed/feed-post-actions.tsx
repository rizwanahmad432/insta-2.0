"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, Heart, MessageCircle, Send, Sparkles, Link2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import api from "@/lib/axios";

export interface FeedPostActionsProps {
  postId: string;
  isLiked?: boolean;
  likesCount: number;
  commentsCount: number;
  isSaved?: boolean;
  onLikeToggle: () => void;
  onSaveToggle: () => void;
  onCommentClick?: () => void;
}

export const FeedPostActions: React.FC<FeedPostActionsProps> = ({
  postId,
  isLiked = false,
  likesCount = 0,
  commentsCount = 0,
  isSaved = false,
  onLikeToggle,
  onSaveToggle,
  onCommentClick,
}) => {
  const queryClient = useQueryClient();
  const [animatingLike, setAnimatingLike] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [isSharingStory, setIsSharingStory] = useState(false);

  const handleLike = () => {
    setAnimatingLike(true);
    onLikeToggle();
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/p/${postId}`);
      toast.success("Link copied to clipboard!");
      setShareMenuOpen(false);
    }
  };

  const handleShareToStory = async () => {
    try {
      setIsSharingStory(true);
      await api.post(`/stories/from-post/${postId}`);
      queryClient.invalidateQueries({ queryKey: ["stories-feed"] });
      queryClient.invalidateQueries({ queryKey: ["stories-me"] });
      toast.success("Post added to your story! ✨");
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Failed to add post to story.");
    } finally {
      setIsSharingStory(false);
      setShareMenuOpen(false);
    }
  };

  return (
    <div className="relative flex items-center justify-between px-3 py-2 select-none">
      {/* LEFT: Like, Comment, Share */}
      <div className="flex items-center gap-4">
        {/* Heart / Like Button */}
        <button
          type="button"
          onClick={handleLike}
          className="focus:outline-none cursor-pointer group"
          aria-label={isLiked ? "Unlike post" : "Like post"}
        >
          <motion.div
            animate={animatingLike ? { scale: [1, 1.4, 0.9, 1.1, 1] } : {}}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            onAnimationComplete={() => setAnimatingLike(false)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Heart
              className={cn(
                "h-[26px] w-[26px] transition-colors duration-150",
                isLiked
                  ? "fill-[#E1306C] text-[#E1306C]"
                  : "text-foreground hover:text-muted-foreground"
              )}
            />
          </motion.div>
        </button>

        {/* Comment Button */}
        <button
          type="button"
          onClick={onCommentClick}
          className="focus:outline-none cursor-pointer text-foreground hover:text-muted-foreground transition-colors"
          aria-label="Comment on post"
        >
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.15 }}
          >
            <MessageCircle className="h-6 w-6" />
          </motion.div>
        </button>

        {/* Share Button & Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShareMenuOpen(!shareMenuOpen)}
            className="focus:outline-none cursor-pointer text-foreground hover:text-muted-foreground transition-colors"
            aria-label="Share post options"
          >
            <motion.div
              whileHover={{ scale: 1.1, rotate: -15 }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.15 }}
            >
              <Send className="h-6 w-6" />
            </motion.div>
          </button>

          {shareMenuOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShareMenuOpen(false)}
              />

              {/* Share Popover Menu */}
              <div className="absolute left-0 bottom-9 z-50 w-48 rounded-2xl border border-border bg-card py-1.5 shadow-xl text-xs font-medium text-foreground animate-in fade-in-50 zoom-in-95 duration-100 divide-y divide-border">
                <div className="py-1">
                  <button
                    type="button"
                    onClick={handleShareToStory}
                    disabled={isSharingStory}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-muted text-left font-medium text-foreground cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="h-4 w-4 text-pink-500 shrink-0" />
                    <span>{isSharingStory ? "Adding to story..." : "Add to your story"}</span>
                  </button>
                </div>
                <div className="py-1">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-muted text-left cursor-pointer"
                  >
                    <Link2 className="h-4 w-4 shrink-0" />
                    <span>Copy Link</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* RIGHT: Bookmark / Save */}
      <button
        type="button"
        onClick={onSaveToggle}
        className="focus:outline-none cursor-pointer text-foreground hover:text-muted-foreground transition-colors ml-auto"
        aria-label={isSaved ? "Unsave post" : "Save post"}
      >
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.15 }}
        >
          <Bookmark
            className={cn(
              "h-6 w-6 transition-colors duration-150",
              isSaved
                ? "fill-foreground text-foreground"
                : "text-foreground"
            )}
          />
        </motion.div>
      </button>
    </div>
  );
};
