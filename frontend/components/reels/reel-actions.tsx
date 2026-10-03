"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Heart,
  MessageCircle,
  Send,
  MoreHorizontal,
  Music,
  Bookmark,
  Check,
  Link2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ReelItem } from "@/hooks/use-reels-feed";
import { useLikeReel } from "@/hooks/use-reel";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

interface ReelActionsProps {
  reel: ReelItem;
  onOpenComments: () => void;
}

export const ReelActions: React.FC<ReelActionsProps> = ({
  reel,
  onOpenComments,
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const { mutate: toggleLike, isPending: isLiking } = useLikeReel();

  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      toast.error("Please log in to like this reel");
      return;
    }
    toggleLike(reel.id);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const reelUrl = `${window.location.origin}/reels/${reel.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Instagram Reel by ${reel.author?.username}`,
          text: reel.caption || "Watch this reel on Instagram Clone",
          url: reelUrl,
        });
        return;
      } catch {
        // Fall back to copy
      }
    }

    try {
      await navigator.clipboard.writeText(reelUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleCopyLink = async () => {
    const reelUrl = `${window.location.origin}/reels/${reel.id}`;
    try {
      await navigator.clipboard.writeText(reelUrl);
      toast.success("Link copied to clipboard!");
      setShowOptionsMenu(false);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <>
      <div className="flex flex-col items-center gap-4 text-white select-none pointer-events-auto">
        {/* Author Avatar with Follow shortcut */}
        <div className="relative group">
          <Link
            href={`/profile/${reel.author?.username}`}
            onClick={(e) => e.stopPropagation()}
            className="block p-0.5 rounded-full border-2 border-white/80 transition-transform active:scale-95"
          >
            <UserAvatar
              src={reel.author?.avatar}
              username={reel.author?.username || "user"}
              size="md"
              className="w-10 h-10 ring-1 ring-black/40"
            />
          </Link>
        </div>

        {/* Like Button */}
        <div className="flex flex-col items-center gap-1">
          <motion.button
            whileTap={{ scale: 0.75 }}
            onClick={handleLike}
            disabled={isLiking}
            className="p-2 rounded-full hover:bg-white/10 transition-colors drop-shadow-md cursor-pointer focus:outline-none"
            aria-label="Like reel"
          >
            <Heart
              className={cn(
                "w-7 h-7 transition-colors drop-shadow-md",
                reel.isLiked
                  ? "fill-red-500 text-red-500"
                  : "text-white hover:text-white/80"
              )}
            />
          </motion.button>
          <span className="text-xs font-semibold drop-shadow-md">
            {formatNumber(reel.likesCount || 0)}
          </span>
        </div>

        {/* Comment Button */}
        <div className="flex flex-col items-center gap-1">
          <motion.button
            whileTap={{ scale: 0.75 }}
            onClick={(e) => {
              e.stopPropagation();
              onOpenComments();
            }}
            className="p-2 rounded-full hover:bg-white/10 transition-colors drop-shadow-md cursor-pointer focus:outline-none"
            aria-label="View comments"
          >
            <MessageCircle className="w-7 h-7 text-white drop-shadow-md" />
          </motion.button>
          <span className="text-xs font-semibold drop-shadow-md">
            {formatNumber(reel.commentsCount || 0)}
          </span>
        </div>

        {/* Share Button */}
        <div className="flex flex-col items-center gap-1">
          <motion.button
            whileTap={{ scale: 0.75 }}
            onClick={handleShare}
            className="p-2 rounded-full hover:bg-white/10 transition-colors drop-shadow-md cursor-pointer focus:outline-none"
            aria-label="Share reel"
          >
            {copied ? (
              <Check className="w-7 h-7 text-emerald-400 drop-shadow-md" />
            ) : (
              <Send className="w-7 h-7 text-white drop-shadow-md -rotate-12" />
            )}
          </motion.button>
          <span className="text-xs font-semibold drop-shadow-md">Share</span>
        </div>

        {/* More Options Button */}
        <div className="relative">
          <motion.button
            whileTap={{ scale: 0.75 }}
            onClick={(e) => {
              e.stopPropagation();
              setShowOptionsMenu((prev) => !prev);
            }}
            className="p-2 rounded-full hover:bg-white/10 transition-colors drop-shadow-md cursor-pointer focus:outline-none"
            aria-label="More options"
          >
            <MoreHorizontal className="w-6 h-6 text-white drop-shadow-md" />
          </motion.button>

          {/* Options Dropdown Menu */}
          <AnimatePresence>
            {showOptionsMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowOptionsMenu(false);
                  }}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  className="absolute bottom-full right-0 mb-2 w-48 bg-card/95 backdrop-blur-md border border-border rounded-xl shadow-2xl p-1.5 z-50 text-foreground font-medium text-xs overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={handleCopyLink}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-muted text-left transition-colors cursor-pointer"
                  >
                    <Link2 className="w-4 h-4 text-muted-foreground" />
                    <span>Copy Link</span>
                  </button>

                  <Link
                    href={`/reels/${reel.id}`}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-muted text-left transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-muted-foreground" />
                    <span>Go to Reel</span>
                  </Link>

                  <button
                    onClick={() => {
                      toast.info("Report submitted for review");
                      setShowOptionsMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-red-500/20 text-red-400 text-left transition-colors cursor-pointer"
                  >
                    <span>Report</span>
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Spinning Vinyl Record Disk */}
        <div className="pt-2">
          <div className="w-9 h-9 rounded-full border border-white/20 p-1 bg-black/60 shadow-lg flex items-center justify-center animate-[spin_4s_linear_infinite]">
            <div className="w-full h-full rounded-full bg-muted border-2 border-border flex items-center justify-center relative overflow-hidden">
              <div className="w-2.5 h-2.5 rounded-full bg-white/90" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
