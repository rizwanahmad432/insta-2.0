"use client";

import React, { useState, useEffect } from "react";
import { Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useFollow } from "@/hooks/use-follow";
import { useFollowStatus } from "@/hooks/use-follow-status";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FollowButtonProps {
  userId: string;
  username?: string;
  isPrivate?: boolean;
  className?: string;
}

export const FollowButton: React.FC<FollowButtonProps> = ({
  userId,
  username = "user",
  isPrivate = false,
  className,
}) => {
  const { data: statusData, isLoading: statusLoading } = useFollowStatus(userId);
  const { follow, unfollow } = useFollow();

  const [status, setStatus] = useState<"not_following" | "pending" | "following">("not_following");
  const [isHovered, setIsHovered] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isActionPending, setIsActionPending] = useState(false);

  // Sync from query status
  useEffect(() => {
    if (statusData) {
      if (statusData.isFollowing) {
        setStatus("following");
      } else if (statusData.followStatus === "PENDING") {
        setStatus("pending");
      } else {
        setStatus("not_following");
      }
    }
  }, [statusData]);

  const handleFollowClick = async () => {
    if (isActionPending) return;

    if (status === "not_following") {
      const nextStatus = isPrivate ? "pending" : "following";
      setStatus(nextStatus);
      setIsActionPending(true);
      try {
        await follow(userId);
      } catch {
        setStatus("not_following");
      } finally {
        setIsActionPending(false);
      }
    } else {
      // Prompt confirmation before unfollowing or cancelling request
      setShowConfirmModal(true);
    }
  };

  const handleConfirmUnfollow = async () => {
    setShowConfirmModal(false);
    const prevStatus = status;
    setStatus("not_following");
    setIsActionPending(true);

    try {
      await unfollow(userId);
    } catch {
      setStatus(prevStatus);
    } finally {
      setIsActionPending(false);
    }
  };

  if (statusLoading && !statusData) {
    return (
      <Button
        disabled
        size="sm"
        className={cn("h-8 min-w-[84px] rounded-xl text-xs font-bold", className)}
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      </Button>
    );
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        disabled={isActionPending}
        onClick={handleFollowClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "h-8 px-4 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer select-none",
          status === "not_following" &&
            "bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] hover:opacity-90 text-white shadow-sm",
          status === "pending" &&
            "border border-input bg-transparent text-foreground hover:bg-muted",
          status === "following" &&
            !isHovered &&
            "border border-input bg-transparent text-foreground",
          status === "following" &&
            isHovered &&
            "border-rose-500/40 bg-rose-500/10 text-rose-500 hover:bg-rose-500/15",
          className
        )}
      >
        {isActionPending ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : status === "not_following" ? (
          "Follow"
        ) : status === "pending" ? (
          "Requested"
        ) : isHovered ? (
          "Unfollow"
        ) : (
          <span className="inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            Following
          </span>
        )}
      </Button>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfirmModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl overflow-hidden text-center divide-y divide-border"
            >
              <div className="p-6 space-y-2">
                <h3 className="text-base font-bold text-foreground">
                  {status === "pending"
                    ? "Cancel follow request?"
                    : `Unfollow @${username}?`}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {status === "pending"
                    ? "They won't receive a notification that you cancelled."
                    : "You will need to request to follow again if their account is private."}
                </p>
              </div>

              <div className="flex flex-col">
                <button
                  type="button"
                  onClick={handleConfirmUnfollow}
                  className="py-3 text-sm font-bold text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  {status === "pending" ? "Cancel Request" : "Unfollow"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="py-3 text-sm font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
