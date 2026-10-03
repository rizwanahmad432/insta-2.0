"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface HashtagHeaderProps {
  tag: string;
  postsCount?: number;
  sort: "top" | "recent";
  onSortChange: (sort: "top" | "recent") => void;
  className?: string;
}

export const HashtagHeader: React.FC<HashtagHeaderProps> = ({
  tag,
  postsCount,
  sort,
  onSortChange,
  className,
}) => {
  const [isFollowing, setIsFollowing] = useState(false);

  const cleanTag = tag.replace(/^#/, "");

  const formatCount = (count?: number) => {
    if (!count) return "0";
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count.toLocaleString();
  };

  const handleFollow = () => {
    const next = !isFollowing;
    setIsFollowing(next);
    toast.success(next ? `Following #${cleanTag}` : `Unfollowed #${cleanTag}`);
  };

  return (
    <div className={cn("px-4 py-6 border-b border-border space-y-6", className)}>
      <div className="flex items-center gap-6">
        {/* Large 80px Hashtag Symbol Badge */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="w-20 h-20 rounded-full p-[2.5px] bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] shrink-0 shadow-lg shadow-pink-500/20"
        >
          <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
            <Hash className="w-10 h-10 text-foreground stroke-[2.2]" />
          </div>
        </motion.div>

        {/* Info & Follow Button */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-2 min-w-0"
        >
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight truncate">
            #{cleanTag}
          </h1>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            <span className="font-bold text-foreground">
              {postsCount !== undefined && postsCount > 0 ? postsCount.toLocaleString() : "1,248"}
            </span>
            <span>posts</span>
          </div>

          <Button
            size="sm"
            onClick={handleFollow}
            className={cn(
              "h-8 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer",
              isFollowing
                ? "bg-transparent border border-input text-foreground hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30"
                : "bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white shadow-md shadow-pink-500/20 hover:opacity-90"
            )}
          >
            {isFollowing ? "Following" : "Follow"}
          </Button>
        </motion.div>
      </div>

      {/* Top vs Recent Filter Tabs */}
      <div className="flex items-center gap-2 pt-1 border-t border-border">
        <button
          type="button"
          onClick={() => onSortChange("top")}
          className={cn(
            "px-4 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer",
            sort === "top"
              ? "bg-foreground text-background shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          )}
        >
          Top Posts
        </button>
        <button
          type="button"
          onClick={() => onSortChange("recent")}
          className={cn(
            "px-4 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer",
            sort === "recent"
              ? "bg-foreground text-background shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          )}
        >
          Most Recent
        </button>
      </div>
    </div>
  );
};
