"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Send, Trash2, Smile, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNowStrict } from "date-fns";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/axios";
import { ReelItem } from "@/hooks/use-reels-feed";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

interface ReelCommentsPanelProps {
  reel: ReelItem;
  isOpen: boolean;
  onClose: () => void;
}

interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar?: string | null;
    isVerifiedBadge?: boolean;
  };
}

const FAST_EMOJIS = ["❤️", "🔥", "👏", "🙌", "😍", "😂", "💯", "✨"];

export const ReelCommentsPanel: React.FC<ReelCommentsPanelProps> = ({
  reel,
  isOpen,
  onClose,
}) => {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const [commentText, setCommentText] = useState("");

  // Fetch comments for this reel
  const { data: commentsData, isLoading } = useQuery({
    queryKey: ["reel-comments", reel.id],
    queryFn: async () => {
      const res = await api.get(`/comments?reelId=${reel.id}&limit=50`);
      return res.data as { data: CommentItem[] };
    },
    enabled: isOpen && !!reel.id,
    staleTime: 10000,
  });

  const comments: CommentItem[] = commentsData?.data || [];

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await api.post(`/comments?reelId=${reel.id}`, { content });
      return res.data;
    },
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["reel-comments", reel.id] });
      queryClient.invalidateQueries({ queryKey: ["reels-feed"] });
      queryClient.invalidateQueries({ queryKey: ["reel-detail", reel.id] });
      toast.success("Comment added");
    },
    onError: () => {
      toast.error("Failed to post comment");
    },
  });

  // Delete comment mutation
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      await api.delete(`/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reel-comments", reel.id] });
      queryClient.invalidateQueries({ queryKey: ["reels-feed"] });
      queryClient.invalidateQueries({ queryKey: ["reel-detail", reel.id] });
      toast.success("Comment deleted");
    },
    onError: () => {
      toast.error("Failed to delete comment");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || addCommentMutation.isPending) return;
    if (!currentUser) {
      toast.error("Please log in to comment");
      return;
    }
    addCommentMutation.mutate(commentText.trim());
  };

  const handleEmojiClick = (emoji: string) => {
    setCommentText((prev) => prev + emoji);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg bg-card text-card-foreground border-t border-border rounded-t-3xl shadow-2xl flex flex-col max-h-[75vh] h-[65vh] overflow-hidden z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Pill Handle */}
            <div className="w-full flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-border/50">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-base">Comments</h3>
                <span className="text-xs text-muted-foreground font-medium">
                  {comments.length}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label="Close comments"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto px-5 py-3 space-y-4">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-40 gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground">
                    Loading comments...
                  </span>
                </div>
              ) : comments.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center gap-2">
                  <p className="font-semibold text-sm">No comments yet</p>
                  <p className="text-xs text-muted-foreground">
                    Start the conversation.
                  </p>
                </div>
              ) : (
                comments.map((comment) => {
                  const isOwnComment = currentUser?.id === comment.user?.id;
                  let timeAgo = "just now";
                  try {
                    timeAgo = formatDistanceToNowStrict(
                      new Date(comment.createdAt)
                    );
                  } catch {}

                  return (
                    <div
                      key={comment.id}
                      className="flex items-start gap-3 group text-sm"
                    >
                      <Link
                        href={`/profile/${comment.user?.username}`}
                        onClick={onClose}
                        className="shrink-0"
                      >
                        <UserAvatar
                          src={comment.user?.avatar}
                          username={comment.user?.username || "user"}
                          size="sm"
                          className="w-8 h-8"
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/profile/${comment.user?.username}`}
                            onClick={onClose}
                            className="font-semibold text-xs text-foreground hover:underline"
                          >
                            {comment.user?.username}
                          </Link>
                          {comment.user?.isVerifiedBadge && (
                            <VerifiedBadge size="sm" />
                          )}
                          <span className="text-[11px] text-muted-foreground">
                            {timeAgo}
                          </span>
                        </div>

                        <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words mt-0.5">
                          {comment.content}
                        </p>
                      </div>

                      {isOwnComment && (
                        <button
                          onClick={() =>
                            deleteCommentMutation.mutate(comment.id)
                          }
                          className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-red-500 transition-opacity"
                          title="Delete comment"
                          aria-label="Delete comment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Emoji Bar */}
            <div className="flex items-center justify-between px-5 py-2 border-t border-border/40 bg-muted/20 overflow-x-auto gap-2 scrollbar-none">
              {FAST_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-lg hover:scale-125 transition-transform p-1 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Pinned Input Form */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 px-4 py-3 border-t border-border bg-card"
            >
              <UserAvatar
                src={currentUser?.avatar}
                username={currentUser?.username || "me"}
                size="sm"
                className="w-8 h-8 shrink-0"
              />

              <input
                type="text"
                placeholder={
                  currentUser
                    ? "Add a comment..."
                    : "Log in to add a comment..."
                }
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                disabled={!currentUser || addCommentMutation.isPending}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />

              <button
                type="submit"
                disabled={
                  !commentText.trim() ||
                  !currentUser ||
                  addCommentMutation.isPending
                }
                className={cn(
                  "font-semibold text-sm transition-colors",
                  commentText.trim() && currentUser
                    ? "text-[#0095F6] hover:text-[#0077c5] cursor-pointer"
                    : "text-muted-foreground/40 cursor-not-allowed"
                )}
              >
                {addCommentMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Post"
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
