"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MoreHorizontal,
  Trash2,
  Edit3,
  Bookmark,
  Flag,
  EyeOff,
  Link2,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PostAuthor } from "@/hooks/use-feed";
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
import api from "@/lib/axios";

export interface FeedPostHeaderProps {
  postId: string;
  author: PostAuthor;
  location?: string | null;
  createdAt: string;
  hasActiveStory?: boolean;
  onPostDeleted?: () => void;
}

export const FeedPostHeader: React.FC<FeedPostHeaderProps> = ({
  postId,
  author,
  location,
  createdAt,
  hasActiveStory = false,
  onPostDeleted,
}) => {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingStory, setIsAddingStory] = useState(false);

  const isOwnPost = currentUser?.id === author.id;

  const timeAgo = createdAt
    ? formatDistanceToNowStrict(new Date(createdAt))
    : "just now";

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/p/${postId}`);
      toast.success("Link copied to clipboard!");
      setMenuOpen(false);
    }
  };

  const handleAddToStory = async () => {
    try {
      setIsAddingStory(true);
      await api.post(`/stories/from-post/${postId}`);
      queryClient.invalidateQueries({ queryKey: ["stories-feed"] });
      queryClient.invalidateQueries({ queryKey: ["stories-me"] });
      toast.success("Post added to your story! ✨");
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Failed to add post to story.");
    } finally {
      setIsAddingStory(false);
      setMenuOpen(false);
    }
  };

  const handleDeletePost = async () => {
    try {
      setIsDeleting(true);
      await api.delete(`/posts/${postId}`);
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Post deleted successfully");
      if (onPostDeleted) onPostDeleted();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Failed to delete post.");
    } finally {
      setIsDeleting(false);
      setDeleteConfirmOpen(false);
      setMenuOpen(false);
    }
  };

  const safeUsername = author?.username ?? "user";
  const timeOrLocation = location
    ? `· ${location}`
    : `· ${timeAgo}`;

  return (
    <div className="relative flex items-center justify-between px-3 py-3 select-none">
      {/* LEFT: Avatar + Story Ring + Info */}
      <div className="flex items-center gap-[10px] overflow-hidden">
        <Link href={`/@${safeUsername}`} className="shrink-0">
          <UserAvatar
            src={author?.avatar ?? null}
            username={safeUsername}
            size="sm"
            hasStory={hasActiveStory}
            hasUnviewedStory={hasActiveStory}
          />
        </Link>

        {/* Username, Verified, Location or Time */}
        <div className="flex items-center gap-1.5 truncate leading-tight">
          <Link
            href={`/@${safeUsername}`}
            className="text-sm font-semibold text-foreground hover:opacity-80 truncate"
          >
            {safeUsername}
          </Link>
          {author?.isVerifiedBadge && <VerifiedBadge size="sm" />}
          <span className="text-xs text-muted-foreground shrink-0">
            {timeOrLocation}
          </span>
        </div>
      </div>

      {/* RIGHT: Three Dots Menu */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus:outline-none cursor-pointer"
          aria-label="Post options"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>

        {menuOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
            />

            {/* Dropdown Menu */}
            <div className="absolute right-0 top-9 z-50 w-48 rounded-2xl border border-border bg-card py-1.5 shadow-xl text-xs font-medium text-foreground animate-in fade-in-50 zoom-in-95 duration-100 divide-y divide-border">
              <div className="py-1">
                {/* Add to Story */}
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

              {isOwnPost ? (
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      toast.info("Edit feature coming soon!");
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-muted text-left cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4 shrink-0" />
                    <span>Edit Caption</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setDeleteConfirmOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 text-left font-semibold cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4 shrink-0" />
                    <span>Delete post</span>
                  </button>
                </div>
              ) : (
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      toast.info("Thank you for your feedback.");
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-muted text-left cursor-pointer"
                  >
                    <EyeOff className="h-4 w-4 shrink-0" />
                    <span>Not Interested</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toast.info("Report submitted.");
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 text-left cursor-pointer"
                  >
                    <Flag className="h-4 w-4 shrink-0" />
                    <span>Report</span>
                  </button>
                </div>
              )}

              <div className="py-1">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 hover:bg-muted text-foreground text-left cursor-pointer"
                >
                  <Link2 className="h-4 w-4 shrink-0" />
                  <span>Copy Link</span>
                </button>
              </div>
            </div>
          </>
        )}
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
    </div>
  );
};
