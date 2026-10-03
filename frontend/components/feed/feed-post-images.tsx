"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { PostImage as PostImageItem } from "@/hooks/use-feed";
import { PostImage } from "@/components/shared/post-image";
import { cn } from "@/lib/utils";

export interface FeedPostImagesProps {
  images?: PostImageItem[];
  caption?: string | null;
  onDoubleTapLike?: () => void;
}

export const FeedPostImages: React.FC<FeedPostImagesProps> = ({
  images,
  caption,
  onDoubleTapLike,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showHeart, setShowHeart] = useState(false);
  const lastTapRef = useRef<number>(0);

  const safeImages = Array.isArray(images) ? images : [];
  const hasMultiple = safeImages.length > 1;

  const handleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;

    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      setShowHeart(true);
      if (onDoubleTapLike) onDoubleTapLike();
      setTimeout(() => {
        setShowHeart(false);
      }, 900);
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex < safeImages.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  if (safeImages.length === 0) {
    return (
      <PostImage
        src={null}
        alt={caption || "Post image"}
        aspectRatio="square"
      />
    );
  }

  const currentImg = safeImages[currentIndex] || safeImages[0];

  return (
    <div
      onClick={handleTap}
      className="relative aspect-square w-full overflow-hidden bg-black select-none cursor-pointer group"
    >
      {/* Current Media Image via PostImage */}
      <PostImage
        key={currentImg?.url || currentIndex}
        src={currentImg?.url ?? null}
        alt={caption || "Post image"}
        aspectRatio="square"
        priority
      />

      {/* Floating Animated Heart on Double Tap */}
      <AnimatePresence>
        {showHeart && (
          <motion.div
            initial={{ scale: 0, opacity: 0, y: 0 }}
            animate={{
              scale: [0, 1.4, 1.1, 0],
              opacity: [0, 1, 1, 0],
              y: [0, -20, -40, -60],
            }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          >
            <Heart className="h-28 w-28 fill-[#E1306C] text-[#E1306C] drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Multiple Image Indicators */}
      {hasMultiple && (
        <>
          {/* Top-Right "1/3" Badge */}
          <div className="absolute top-3 right-3 z-20 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            {currentIndex + 1}/{safeImages.length}
          </div>

          {/* Left Arrow Button */}
          {currentIndex > 0 && (
            <button
              type="button"
              onClick={prevImage}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 hover:bg-black/80 transition-all focus:outline-none"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          {/* Right Arrow Button */}
          {currentIndex < safeImages.length - 1 && (
            <button
              type="button"
              onClick={nextImage}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 hover:bg-black/80 transition-all focus:outline-none"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          {/* Bottom Pagination Dots (Active: white 8px, Inactive: white/40 6px) */}
          <div className="absolute bottom-3 left-0 right-0 z-20 flex items-center justify-center gap-1.5 pointer-events-none">
            {safeImages.map((_, idx) => (
              <span
                key={idx}
                className={cn(
                  "rounded-full transition-all duration-200",
                  idx === currentIndex
                    ? "h-2 w-2 bg-white shadow-xs"
                    : "h-1.5 w-1.5 bg-white/40"
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
