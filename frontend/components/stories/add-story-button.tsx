"use client";

import React from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { StoryMediaItem } from "@/hooks/use-stories-feed";
import { AvatarFallback } from "@/components/shared/avatar-fallback";

interface AddStoryButtonProps {
  onOpenUpload: () => void;
  onViewOwnStory?: () => void;
  ownStories?: StoryMediaItem[];
}

export const AddStoryButton: React.FC<AddStoryButtonProps> = ({
  onOpenUpload,
  onViewOwnStory,
  ownStories,
}) => {
  const user = useAuthStore((state) => state.user);
  const hasOwnStories = Boolean(ownStories && ownStories.length > 0);

  const handleClick = () => {
    if (hasOwnStories && onViewOwnStory) {
      onViewOwnStory();
    } else {
      onOpenUpload();
    }
  };

  return (
    <div className="flex flex-col items-center gap-1.5 shrink-0 select-none">
      <motion.div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick();
          }
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        className="group relative focus:outline-none cursor-pointer"
      >
        {/* Ring Wrapper with gradient */}
        <div className="rounded-full p-[2px] bg-[linear-gradient(45deg,#F09433,#E6683C,#DC2743,#CC2366,#BC1888)]">
          <div className="rounded-full p-[2px] bg-card">
            <AvatarFallback
              src={user?.avatar ?? null}
              username={user?.username ?? "You"}
              size={56}
              className="object-cover"
            />
          </div>
        </div>

        {/* Plus Badge Overlay (bottom right: 18px circle, bg-gradient pink→purple) */}
        {!hasOwnStories ? (
          <div className="absolute bottom-0 right-0 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 text-white border border-background shadow-sm">
            <Plus className="h-3 w-3 stroke-[3]" />
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenUpload();
            }}
            className="absolute bottom-0 right-0 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 text-white border border-background shadow-sm hover:scale-110 transition-transform cursor-pointer"
            title="Add to your story"
          >
            <Plus className="h-3 w-3 stroke-[3]" />
          </button>
        )}
      </motion.div>

      <span className="text-xs text-muted-foreground mt-0.5 text-center max-w-[60px] truncate">
        Your story
      </span>
    </div>
  );
};
