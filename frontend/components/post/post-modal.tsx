"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  X,
  MoreHorizontal,
  Smile,
  Sparkles,
  Trash2,
  Link2,
} from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import api from "@/lib/axios";
import { ExplorePost } from "@/hooks/use-explore";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { useAuthStore } from "@/store/auth.store";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

interface PostModalProps {
  post: ExplorePost | null;
  isOpen: boolean;
  onClose: () => void;
  onPostDeleted?: () => void;
}

export const PostModal: React.FC<PostModalProps> = ({
  post,
  isOpen,
  onClose,
  onPostDeleted,
}) => {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingStory, setIsAddingStory] = useState(false);

  const isOwnPost = currentUser?.id === post?.author?.id;

  const handleAddToStory = async () => {
    if (!post?.id) return;
    try {
      setIsAddingStory(true);
      await api.post(`/stories/from-post/${post.id}`);
      queryClient.invalidateQueries({ queryKey: ["stories-feed"] });
      queryClient.invalidateQueries({ queryKey: ["stories-me"] });
      toast.success("Post added to your story! ✨");
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Failed to add post to story.");
    } finally {
      setIsAddingStory(false);
      setOptionsMenuOpen(false);
    }
  };

  const handleDeletePost = async () => {
    if (!post?.id) return;
    try {
      setIsDeleting(true);
      await api.delete(`/posts/${post.id}`);
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["explore-posts"] });
      toast.success("Post deleted successfully");
      if (onPostDeleted) onPostDeleted();
      onClose();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Failed to delete post.");
    } finally {
      setIsDeleting(false);
      setDeleteConfirmOpen(false);
      setOptionsMenuOpen(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined" && post?.id) {
      navigator.clipboard.writeText(`${window.location.origin}/p/${post.id}`);
      toast.success("Link copied to clipboard!");
      setOptionsMenuOpen(false);
    }
  };

  const commentInputRef = useRef<HTMLInputElement>(null);

  // Sync post state on open
  useEffect(() => {
    if (post) {
      setActiveImageIndex(0);
      setIsLiked(!!post.isLiked);
      setLikesCount(post.likesCount || 0);
      setIsSaved(!!post.isSaved);
    }
  }, [post]);

  // Lock body scroll and listen for ESC key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Fetch comments
  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: ["post-comments", post?.id],
    queryFn: async () => {
      if (!post?.id) return { data: [] };
      const res = await api.get(`/comments?postId=${post.id}&limit=50`);
      return res.data as { data: CommentItem[] };
    },
    enabled: !!post?.id && isOpen,
  });

  const comments: CommentItem[] = commentsData?.data || [];

  // Submit comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!post?.id) throw new Error("No post selected");
      const res = await api.post(`/comments?postId=${post.id}`, { content });
      return res.data;
    },
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["post-comments", post?.id] });
      queryClient.invalidateQueries({ queryKey: ["explore"] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      toast.success("Comment posted");
    },
    onError: () => {
      toast.error("Failed to post comment");
    },
  });

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || addCommentMutation.isPending) return;
    addCommentMutation.mutate(commentText.trim());
  };

  // Like toggle
  const toggleLike = async () => {
    if (!post) return;
    const nextIsLiked = !isLiked;
    const nextCount = nextIsLiked ? likesCount + 1 : Math.max(0, likesCount - 1);
    setIsLiked(nextIsLiked);
    setLikesCount(nextCount);

    try {
      await api.post("/likes", {
        targetType: "post",
        targetId: post.id,
      });
      queryClient.invalidateQueries({ queryKey: ["explore"] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    } catch {
      setIsLiked(!nextIsLiked);
      setLikesCount(likesCount);
      toast.error("Failed to update like");
    }
  };

  // Save toggle
  const toggleSave = async () => {
    if (!post) return;
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);

    try {
      await api.post(`/posts/${post.id}/save`);
      toast.success(nextSaved ? "Saved to bookmarks" : "Removed from bookmarks");
      queryClient.invalidateQueries({ queryKey: ["explore"] });
    } catch {
      setIsSaved(!nextSaved);
      toast.error("Failed to update saved status");
    }
  };

  // Follow toggle
  const toggleFollow = async () => {
    if (!post?.author?.id) return;
    const nextFollowing = !isFollowing;
    setIsFollowing(nextFollowing);

    try {
      await api.post(`/follow/${post.author.id}`);
      toast.success(nextFollowing ? `Following @${post.author.username}` : `Unfollowed @${post.author.username}`);
    } catch {
      setIsFollowing(!nextFollowing);
      toast.error("Failed to update follow status");
    }
  };

  // Copy share link
  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/p/${post?.id}`);
      toast.success("Link copied to clipboard!");
    }
  };

  if (!isOpen || !post) return null;

  const images = post.images && post.images.length > 0
    ? post.images
    : [{ id: "placeholder", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80", order: 0 }];

  // Format caption text with hashtag and mention links
  const renderFormattedText = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_]+|@[a-zA-Z0-9_]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        const tag = part.slice(1);
        return (
          <Link
            key={index}
            href={`/hashtag/${tag}`}
            onClick={onClose}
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
            onClick={onClose}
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
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-xs cursor-pointer"
        />

        {/* Close Button top-right on desktop */}
        <button
          onClick={onClose}
          className="fixed top-4 right-4 z-50 hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative z-10 w-full max-w-5xl h-full sm:h-[88vh] max-h-[820px] bg-card sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row border border-border"
          onClick={(e) => e.stopPropagation()}
        >
          {/* LEFT: Image Carousel (Desktop 60%, Mobile top) */}
          <div className="relative w-full md:w-[60%] h-[340px] sm:h-[420px] md:h-full bg-black flex items-center justify-center select-none overflow-hidden shrink-0">
            <div className="relative w-full h-full">
              <Image
                src={
                  images[activeImageIndex]?.url?.startsWith("http")
                    ? images[activeImageIndex]?.url
                    : "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80"
                }
                alt={post.caption || "Instagram post"}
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

            {/* Previous Button */}
            {images.length > 1 && activeImageIndex > 0 && (
              <button
                type="button"
                onClick={() => setActiveImageIndex((prev) => prev - 1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-foreground flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer z-10"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Next Button */}
            {images.length > 1 && activeImageIndex < images.length - 1 && (
              <button
                type="button"
                onClick={() => setActiveImageIndex((prev) => prev + 1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-foreground flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer z-10"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {/* Pagination Dots */}
            {images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={cn(
                      "h-1.5 rounded-full transition-all cursor-pointer",
                      idx === activeImageIndex
                        ? "w-5 bg-white"
                        : "w-1.5 bg-white/50 hover:bg-white/70"
                    )}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Header, Comments, Actions (Desktop 40%, Mobile bottom) */}
          <div className="w-full md:w-[40%] flex flex-col h-full bg-card divide-y divide-border min-h-0">
            {/* Header */}
            <div className="px-4 py-3.5 flex items-center justify-between shrink-0 bg-card z-10">
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar
                  src={post.author?.avatar}
                  username={post.author?.username || "user"}
                  size="sm"
                />
                <div className="flex items-center gap-1.5 min-w-0">
                  <Link
                    href={`/profile/${post.author?.username}`}
                    onClick={onClose}
                    className="font-bold text-sm text-foreground hover:opacity-80 truncate"
                  >
                    {post.author?.username}
                  </Link>
                  {post.author?.isVerifiedBadge && <VerifiedBadge size="sm" />}
                  {currentUser?.id !== post.author?.id && (
                    <>
                      <span className="text-muted-foreground text-xs">·</span>
                      <button
                        type="button"
                        onClick={toggleFollow}
                        className={cn(
                          "text-xs font-semibold transition-colors cursor-pointer",
                          isFollowing
                            ? "text-muted-foreground hover:text-foreground"
                            : "text-[#0095F6] hover:text-blue-600"
                        )}
                      >
                        {isFollowing ? "Following" : "Follow"}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="relative flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setOptionsMenuOpen(!optionsMenuOpen)}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  aria-label="More options"
                >
                  <MoreHorizontal className="w-5 h-5" />
                </button>

                {optionsMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setOptionsMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-8 z-50 w-48 rounded-2xl border border-border bg-card py-1.5 shadow-xl text-xs font-medium text-foreground animate-in fade-in-50 zoom-in-95 duration-100 divide-y divide-border">
                      <div className="py-1">
                        <button
                          type="button"
                          onClick={handleAddToStory}
                          disabled={isAddingStory}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-muted text-left font-medium text-foreground cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles className="h-4 w-4 text-pink-500 shrink-0" />
                          <span>{isAddingStory ? "Adding to story..." : "Add to your story"}</span>
                        </button>
                      </div>

                      {isOwnPost && (
                        <div className="py-1">
                          <button
                            type="button"
                            onClick={() => {
                              setOptionsMenuOpen(false);
                              setDeleteConfirmOpen(true);
                            }}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 text-left font-semibold cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4 shrink-0" />
                            <span>Delete post</span>
                          </button>
                        </div>
                      )}

                      <div className="py-1">
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-muted text-left text-foreground cursor-pointer"
                        >
                          <Link2 className="h-4 w-4 shrink-0" />
                          <span>Copy link</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="sm:hidden p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Caption & Comments Scrollable Area */}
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
                        onClick={onClose}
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

              {/* Comments List */}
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
                            onClick={onClose}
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
              {/* Buttons */}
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
                      onClick={handleShare}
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
                    aria-label={isSaved ? "Remove from bookmarks" : "Bookmark"}
                  >
                    <Bookmark className={cn("w-6 h-6", isSaved && "fill-foreground")} />
                  </button>
                </div>

                {/* Likes count */}
                <p className="text-sm font-bold text-foreground">
                  {likesCount.toLocaleString()} {likesCount === 1 ? "like" : "likes"}
                </p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  {formatDistanceToNowStrict(new Date(post.createdAt), { addSuffix: true })}
                </p>
              </div>

              {/* Add Comment Input */}
              <form onSubmit={handleCommentSubmit} className="px-4 py-2.5 flex items-center gap-2">
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  aria-label="Add emoji"
                >
                  <Smile className="w-5 h-5" />
                </button>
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
        </motion.div>
      </div>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete post?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this post? This action cannot be undone and will permanently remove your post.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeletePost}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white font-medium"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AnimatePresence>
  );
};
