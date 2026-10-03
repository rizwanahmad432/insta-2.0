"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Smile,
  MapPin,
  Trash2,
  Edit,
  Link2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNowStrict } from "date-fns";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import api from "@/lib/axios";
import { PostDetail } from "@/hooks/use-post-detail";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { FollowButton } from "@/components/profile/follow-button";
import { EditPostModal } from "./edit-post-modal";
import { DeletePostDialog } from "./delete-post-dialog";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  likesCount?: number;
  user: {
    id: string;
    username: string;
    avatar?: string | null;
    isVerifiedBadge?: boolean;
  };
}

interface PostDetailViewProps {
  post: PostDetail;
}

const FAST_EMOJIS = ["❤️", "🔥", "👏", "🙌", "😍", "😂"];

export const PostDetailView: React.FC<PostDetailViewProps> = ({ post }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const isOwnPost = currentUser?.id === post.author?.id;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [isLiked, setIsLiked] = useState(!!post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [isSaved, setIsSaved] = useState(!!post.isSaved);

  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const commentInputRef = useRef<HTMLInputElement>(null);
  const lastTapRef = useRef<number>(0);

  // Fetch post comments
  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: ["post-comments", post.id],
    queryFn: async () => {
      const res = await api.get(`/comments?postId=${post.id}&limit=50`);
      return res.data as { data: CommentItem[] };
    },
    enabled: !!post.id,
  });

  const comments: CommentItem[] = commentsData?.data || [];

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await api.post(`/comments?postId=${post.id}`, { content });
      return res.data;
    },
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["post-comments", post.id] });
      queryClient.invalidateQueries({ queryKey: ["post-detail", post.id] });
      toast.success("Comment posted");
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
      queryClient.invalidateQueries({ queryKey: ["post-comments", post.id] });
      queryClient.invalidateQueries({ queryKey: ["post-detail", post.id] });
      toast.success("Comment deleted");
    },
    onError: () => {
      toast.error("Failed to delete comment");
    },
  });

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || addCommentMutation.isPending) return;
    addCommentMutation.mutate(commentText.trim());
  };

  const toggleLike = async () => {
    const nextIsLiked = !isLiked;
    const nextCount = nextIsLiked ? likesCount + 1 : Math.max(0, likesCount - 1);
    setIsLiked(nextIsLiked);
    setLikesCount(nextCount);

    try {
      await api.post("/likes", { targetType: "post", targetId: post.id });
      queryClient.invalidateQueries({ queryKey: ["post-detail", post.id] });
    } catch {
      setIsLiked(!nextIsLiked);
      setLikesCount(likesCount);
      toast.error("Failed to update like");
    }
  };

  const toggleSave = async () => {
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);

    try {
      await api.post(`/posts/${post.id}/save`);
      toast.success(nextSaved ? "Saved to bookmarks" : "Removed from bookmarks");
      queryClient.invalidateQueries({ queryKey: ["saved-posts"] });
    } catch {
      setIsSaved(!nextSaved);
      toast.error("Failed to update saved status");
    }
  };

  // Double tap to like on image
  const handleImageTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      if (!isLiked) {
        toggleLike();
      }
      setShowHeartAnim(true);
      setTimeout(() => setShowHeartAnim(false), 800);
    }
    lastTapRef.current = now;
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/p/${post.id}`);
      toast.success("Link copied to clipboard!");
    }
    setShowOptionsMenu(false);
  };

  const images = post.images && post.images.length > 0
    ? post.images
    : [{ id: "placeholder", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80", order: 0 }];

  const renderFormattedText = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_]+|@[a-zA-Z0-9_]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        const tag = part.slice(1);
        return (
          <Link
            key={index}
            href={`/hashtag/${tag}`}
            className="text-blue-500 hover:underline font-medium"
          >
            {part}
          </Link>
        );
      }
      if (part.startsWith("@")) {
        const username = part.slice(1);
        return (
          <Link
            key={index}
            href={`/profile/${username}`}
            className="text-blue-500 hover:underline font-medium"
          >
            {part}
          </Link>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto rounded-2xl overflow-hidden border border-border shadow-xl bg-card flex flex-col md:flex-row min-h-[540px] md:h-[760px]">
      {/* LEFT: Image Area (Desktop 60%) */}
      <div
        onClick={handleImageTap}
        className="relative w-full md:w-[60%] h-[360px] sm:h-[460px] md:h-full bg-black flex items-center justify-center select-none overflow-hidden shrink-0 cursor-pointer"
      >
        <div className="relative w-full h-full">
          <Image
            src={
              images[activeImageIndex]?.url?.startsWith("http")
                ? images[activeImageIndex]?.url
                : "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80"
            }
            alt={post.caption || "Post photo"}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-contain"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              target.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80";
            }}
          />
        </div>

        {/* Double-Tap Heart Animation */}
        <AnimatePresence>
          {showHeartAnim && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 0.95 }}
              exit={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
            >
              <Heart className="w-24 h-24 text-white fill-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Carousel Arrows */}
        {images.length > 1 && activeImageIndex > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImageIndex((prev) => prev - 1);
            }}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-foreground flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer z-10"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {images.length > 1 && activeImageIndex < images.length - 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImageIndex((prev) => prev + 1);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-foreground flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer z-10"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Dots */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIndex(i);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all cursor-pointer",
                  i === activeImageIndex ? "w-5 bg-white" : "w-1.5 bg-white/50"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Info, Comments, Actions (Desktop 40%) */}
      <div className="w-full md:w-[40%] flex flex-col h-full bg-card divide-y divide-border min-h-0">
        {/* Header */}
        <div className="px-4 py-3.5 flex items-center justify-between shrink-0 bg-card z-10">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar
              src={post.author?.avatar}
              username={post.author?.username || "user"}
              size="sm"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Link
                  href={`/profile/${post.author?.username}`}
                  className="font-bold text-sm text-foreground hover:opacity-80 truncate"
                >
                  {post.author?.username}
                </Link>
                {post.author?.isVerifiedBadge && <VerifiedBadge size="sm" />}
                {!isOwnPost && (
                  <>
                    <span className="text-muted-foreground text-xs">·</span>
                    <FollowButton
                      userId={post.author?.id}
                      username={post.author?.username}
                      className="h-6 text-[11px] px-2.5"
                    />
                  </>
                )}
              </div>
              {post.location && (
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  <span className="truncate">{post.location}</span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowOptionsMenu(true)}
            className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="Post options"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Caption & Comments List (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 text-sm">
          {/* Caption */}
          {post.caption && (
            <div className="flex items-start gap-3">
              <UserAvatar
                src={post.author?.avatar}
                username={post.author?.username || "user"}
                size="xs"
              />
              <div className="flex-1 min-w-0 text-sm leading-snug">
                <p>
                  <Link
                    href={`/profile/${post.author?.username}`}
                    className="font-bold mr-1.5 hover:opacity-80"
                  >
                    {post.author?.username}
                  </Link>
                  {renderFormattedText(post.caption)}
                </p>
                <span className="text-[11px] text-muted-foreground block pt-1">
                  {formatDistanceToNowStrict(new Date(post.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          )}

          {/* Comments */}
          {commentsLoading ? (
            <div className="space-y-3 pt-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-7 h-7 rounded-full bg-muted" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 w-28 bg-muted rounded" />
                    <div className="h-3 w-40 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : comments.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground space-y-1">
              <p className="font-semibold text-sm">No comments yet.</p>
              <p className="text-xs">Be the first to share your thoughts!</p>
            </div>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="flex items-start justify-between gap-3 group">
                <div className="flex items-start gap-3 min-w-0">
                  <UserAvatar
                    src={c.user?.avatar}
                    username={c.user?.username || "user"}
                    size="xs"
                  />
                  <div className="min-w-0 text-sm leading-snug">
                    <p>
                      <Link
                        href={`/profile/${c.user?.username}`}
                        className="font-bold mr-1.5 hover:opacity-80"
                      >
                        {c.user?.username}
                      </Link>
                      {c.content}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-1">
                      <span>
                        {formatDistanceToNowStrict(new Date(c.createdAt), { addSuffix: true })}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCommentText(`@${c.user?.username} `);
                          commentInputRef.current?.focus();
                        }}
                        className="hover:text-foreground font-semibold cursor-pointer"
                      >
                        Reply
                      </button>
                      {(currentUser?.id === c.user?.id || isOwnPost) && (
                        <button
                          type="button"
                          onClick={() => deleteCommentMutation.mutate(c.id)}
                          className="hover:text-rose-500 font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="text-muted-foreground hover:text-rose-500 pt-1 shrink-0 cursor-pointer"
                  aria-label="Like comment"
                >
                  <Heart className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Actions & Comment Input Area */}
        <div className="shrink-0 bg-card divide-y divide-border">
          <div className="px-4 py-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleLike}
                  className={cn(
                    "transition-transform active:scale-125 cursor-pointer",
                    isLiked ? "text-rose-500 fill-rose-500" : "text-foreground hover:opacity-75"
                  )}
                  aria-label={isLiked ? "Unlike" : "Like"}
                >
                  <Heart className={cn("w-6 h-6", isLiked && "fill-rose-500")} />
                </button>
                <button
                  type="button"
                  onClick={() => commentInputRef.current?.focus()}
                  className="text-foreground hover:opacity-75 transition-opacity cursor-pointer"
                  aria-label="Comment"
                >
                  <MessageCircle className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="text-foreground hover:opacity-75 transition-opacity cursor-pointer"
                  aria-label="Share"
                >
                  <Send className="w-6 h-6" />
                </button>
              </div>

              <button
                type="button"
                onClick={toggleSave}
                className={cn(
                  "transition-colors cursor-pointer",
                  isSaved ? "text-foreground fill-foreground" : "text-foreground hover:opacity-75"
                )}
                aria-label={isSaved ? "Remove bookmark" : "Save bookmark"}
              >
                <Bookmark className={cn("w-6 h-6", isSaved && "fill-foreground")} />
              </button>
            </div>

            <p className="text-sm font-bold text-foreground">
              {likesCount.toLocaleString()} {likesCount === 1 ? "like" : "likes"}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
              {formatDistanceToNowStrict(new Date(post.createdAt), { addSuffix: true })}
            </p>
          </div>

          {/* Add Comment Input */}
          <form onSubmit={handleCommentSubmit} className="px-4 py-2.5 flex items-center gap-2">
            <input
              ref={commentInputRef}
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="submit"
              disabled={!commentText.trim() || addCommentMutation.isPending}
              className="text-sm font-bold text-[#0095F6] hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Post
            </button>
          </form>
        </div>
      </div>

      {/* Post Options Menu Modal */}
      <AnimatePresence>
        {showOptionsMenu && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowOptionsMenu(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl overflow-hidden divide-y divide-border text-sm text-center"
            >
              {isOwnPost ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOptionsMenu(false);
                      setShowEditModal(true);
                    }}
                    className="w-full py-3.5 font-bold text-foreground hover:bg-muted cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOptionsMenu(false);
                      setShowDeleteDialog(true);
                    }}
                    className="w-full py-3.5 font-bold text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  >
                    Delete
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    toast.error("Report submitted");
                    setShowOptionsMenu(false);
                  }}
                  className="w-full py-3.5 font-bold text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                >
                  Report
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full py-3.5 font-medium text-foreground hover:bg-muted cursor-pointer"
              >
                Copy link
              </button>

              <button
                type="button"
                onClick={() => setShowOptionsMenu(false)}
                className="w-full py-3.5 font-medium text-foreground hover:bg-muted cursor-pointer"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Post Modal */}
      <EditPostModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        postId={post.id}
        initialCaption={post.caption}
        initialLocation={post.location}
      />

      {/* Delete Post Dialog */}
      <DeletePostDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        postId={post.id}
        onDeleted={() => router.push("/")}
      />
    </div>
  );
};
