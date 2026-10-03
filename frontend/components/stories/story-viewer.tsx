"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Send, X } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { StoryGroup, StoryMediaItem } from "@/hooks/use-stories-feed";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useAuthStore } from "@/store/auth.store";
import api from "@/lib/axios";

export interface StoryViewerProps {
  storyGroups: StoryGroup[];
  initialGroupIndex?: number;
  onClose: () => void;
}

export const StoryViewer: React.FC<StoryViewerProps> = ({
  storyGroups,
  initialGroupIndex = 0,
  onClose,
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const [groupIndex, setGroupIndex] = useState(initialGroupIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const currentGroup = storyGroups[groupIndex];
  const currentStory: StoryMediaItem | undefined =
    currentGroup?.stories[storyIndex];

  // Duration in milliseconds (5 seconds per story)
  const STORY_DURATION = 5000;
  const UPDATE_INTERVAL = 50;

  // Mark story as viewed on active story change
  useEffect(() => {
    if (!currentStory?.id) return;
    api.get(`/stories/${currentStory.id}`).catch(() => {
      // Ignored if already viewed or server offline
    });
  }, [currentStory?.id]);

  // Navigate to Next Story or Next Group
  const goToNext = useCallback(() => {
    if (!currentGroup) return;

    if (storyIndex < currentGroup.stories.length - 1) {
      setStoryIndex((prev) => prev + 1);
      setProgress(0);
    } else if (groupIndex < storyGroups.length - 1) {
      setGroupIndex((prev) => prev + 1);
      setStoryIndex(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [currentGroup, storyIndex, groupIndex, storyGroups.length, onClose]);

  // Navigate to Previous Story or Previous Group
  const goToPrevious = useCallback(() => {
    if (storyIndex > 0) {
      setStoryIndex((prev) => prev - 1);
      setProgress(0);
    } else if (groupIndex > 0) {
      const prevGroup = storyGroups[groupIndex - 1];
      setGroupIndex((prev) => prev - 1);
      setStoryIndex(prevGroup.stories.length - 1);
      setProgress(0);
    } else {
      setProgress(0);
    }
  }, [storyIndex, groupIndex, storyGroups]);

  // Auto-progress timer
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goToNext();
          return 0;
        }
        return prev + (UPDATE_INTERVAL / STORY_DURATION) * 100;
      });
    }, UPDATE_INTERVAL);

    return () => clearInterval(timer);
  }, [isPaused, goToNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        goToNext();
      } else if (e.key === "ArrowLeft") {
        goToPrevious();
      } else if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrevious, onClose]);

  if (!currentGroup || !currentStory) return null;

  const isOwnStory = currentGroup.author.id === currentUser?.id;
  const timeAgo = currentStory.createdAt
    ? formatDistanceToNowStrict(new Date(currentStory.createdAt))
    : "just now";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md select-none">
      
      {/* Background Close Button on top right */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white/80 hover:text-white hover:bg-black/60 transition-colors cursor-pointer"
        aria-label="Close story viewer"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Main Story Container */}
      <div 
        className="relative w-full max-w-[420px] h-[90vh] max-h-[820px] rounded-2xl overflow-hidden bg-background flex flex-col justify-between shadow-2xl border border-white/10"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        
        {/* Top Overlay: Progress Bars + Header */}
        <div className="relative z-30 pt-3 px-3.5 space-y-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
          {/* Progress Bars */}
          <div className="flex items-center gap-1.5 w-full">
            {currentGroup.stories.map((story, idx) => {
              const isPast = idx < storyIndex;
              const isCurrent = idx === storyIndex;
              return (
                <div
                  key={story.id || idx}
                  className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden"
                >
                  <div
                    className="h-full bg-white transition-all ease-linear"
                    style={{
                      width: isPast ? "100%" : isCurrent ? `${progress}%` : "0%",
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Story Author Header */}
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5">
              <UserAvatar
                src={currentGroup.author.avatar}
                username={currentGroup.author.username}
                size="sm"
              />
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <span>{currentGroup.author.username}</span>
                <span className="text-white/60">· {timeAgo}</span>
              </div>
            </div>

            {!isOwnStory && (
              <button
                type="button"
                className="text-xs font-bold text-white hover:text-pink-400 transition-colors mr-10"
              >
                Follow
              </button>
            )}
          </div>
        </div>

        {/* Media Container with Framer Motion slide */}
        <div className="relative flex-1 w-full overflow-hidden flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStory.id || `${groupIndex}-${storyIndex}`}
              initial={{ opacity: 0, x: 150 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -150 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              {currentStory.mediaType === "VIDEO" ? (
                <video
                  src={currentStory.mediaUrl}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-contain"
                />
              ) : (
                <Image
                  src={currentStory.mediaUrl}
                  alt={currentStory.caption || "Story"}
                  fill
                  sizes="420px"
                  className="object-contain"
                  priority
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Left & Right Tap Zones */}
          <div
            onClick={goToPrevious}
            className="absolute left-0 top-0 bottom-0 w-1/3 z-20 cursor-pointer"
            aria-label="Previous story"
          />
          <div
            onClick={goToNext}
            className="absolute right-0 top-0 bottom-0 w-2/3 z-20 cursor-pointer"
            aria-label="Next story"
          />
        </div>

        {/* Bottom Reply Bar */}
        <div className="relative z-30 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex items-center gap-3">
          <div className="flex-1 flex items-center rounded-full border border-white/25 bg-black/40 px-4 py-2 backdrop-blur-md">
            <input
              type="text"
              placeholder={`Reply to ${currentGroup.author.username}...`}
              className="w-full bg-transparent text-xs text-white placeholder:text-white/60 focus:outline-none"
            />
            <button type="button" className="text-white/80 hover:text-white pl-2">
              <Send className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsLiked(!isLiked)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 border border-white/20 text-white backdrop-blur-md transition-transform active:scale-75 cursor-pointer"
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                isLiked ? "fill-pink-500 text-pink-500" : "text-white"
              }`}
            />
          </button>
        </div>

      </div>
    </div>
  );
};
