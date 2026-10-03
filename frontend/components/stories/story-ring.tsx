"use client";

import React from "react";
import { motion } from "framer-motion";
import { StoryAuthor, StoryMediaItem } from "@/hooks/use-stories-feed";
import { AvatarFallback } from "@/components/shared/avatar-fallback";
import { cn } from "@/lib/utils";

export interface StoryRingProps {
  author: StoryAuthor;
  stories: StoryMediaItem[];
  hasUnviewed: boolean;
  onClick: () => void;
}

export const StoryRing: React.FC<StoryRingProps> = ({
  author,
  hasUnviewed,
  onClick,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      className="group flex flex-col items-center gap-1.5 focus:outline-none cursor-pointer shrink-0 select-none"
    >
      {/* Ring: unviewed (gradient) or viewed (zinc-700) */}
      <div
        className={cn(
          "rounded-full p-[2px] transition-all duration-300",
          hasUnviewed
            ? "bg-[linear-gradient(45deg,#F09433,#E6683C,#DC2743,#CC2366,#BC1888)] shadow-xs"
            : "bg-border"
        )}
      >
        {/* Inner gap */}
        <div className="rounded-full p-[2px] bg-card">
          <AvatarFallback
            src={author?.avatar ?? null}
            username={author?.username ?? "User"}
            size={56}
            className={cn(
              "object-cover transition-opacity duration-200",
              !hasUnviewed && "opacity-70"
            )}
          />
        </div>
      </div>

      {/* Truncated Username */}
      <span className="text-[11px] text-muted-foreground truncate max-w-[64px] text-center font-normal">
        {author?.username ?? "User"}
      </span>
    </motion.button>
  );
};
