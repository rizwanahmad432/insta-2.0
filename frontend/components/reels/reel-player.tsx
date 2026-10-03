"use client";

import React, { useRef, useState, useEffect } from "react";
import { Play, Pause, Volume2, VolumeX, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ReelItem } from "@/hooks/use-reels-feed";
import { useLikeReel } from "@/hooks/use-reel";
import { ReelActions } from "./reel-actions";
import { ReelInfo } from "./reel-info";
import { ReelCommentsPanel } from "./reel-comments-panel";
import { cn } from "@/lib/utils";

interface ReelPlayerProps {
  reel: ReelItem;
  isActive: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const ReelPlayer: React.FC<ReelPlayerProps> = ({
  reel,
  isActive,
  isMuted,
  onToggleMute,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastTapRef = useRef<number>(0);
  const singleTapTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayIcon, setShowPlayIcon] = useState(false);
  const [iconType, setIconType] = useState<"play" | "pause">("play");
  const [progress, setProgress] = useState(0);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const { mutate: toggleLike } = useLikeReel();

  // Play / Pause depending on isActive
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            // Autoplay with sound might fail without user interaction
            setIsPlaying(false);
          });
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [isActive]);

  // Keep muted state in sync with video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Update progress bar
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const currentProgress = (video.currentTime / video.duration) * 100;
    setProgress(currentProgress);
  };

  // Video click handler: handles tap-to-pause and double-tap-to-like
  const handleContainerClick = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 280;

    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // DOUBLE TAP: Trigger heart animation and like
      if (singleTapTimeoutRef.current) {
        clearTimeout(singleTapTimeoutRef.current);
        singleTapTimeoutRef.current = null;
      }
      triggerDoubleTapLike();
      lastTapRef.current = 0;
    } else {
      // SINGLE TAP (delay slightly to distinguish from double tap)
      lastTapRef.current = now;
      singleTapTimeoutRef.current = setTimeout(() => {
        togglePlayPause();
      }, DOUBLE_TAP_DELAY);
    }
  };

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
      setIconType("play");
    } else {
      video.pause();
      setIsPlaying(false);
      setIconType("pause");
    }

    setShowPlayIcon(true);
    setTimeout(() => setShowPlayIcon(false), 600);
  };

  const triggerDoubleTapLike = () => {
    setShowHeartBurst(true);
    if (!reel.isLiked) {
      toggleLike(reel.id);
    }
    setTimeout(() => setShowHeartBurst(false), 900);
  };

  return (
    <div
      onClick={handleContainerClick}
      className="relative w-full h-full max-w-[440px] mx-auto bg-black rounded-none md:rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center select-none"
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={reel.videoUrl}
        poster={reel.coverUrl || undefined}
        loop
        playsInline
        muted={isMuted}
        onTimeUpdate={handleTimeUpdate}
        className="w-full h-full object-cover cursor-pointer"
      />

      {/* Top Gradient Overlay */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/60 to-transparent pointer-events-none z-10" />

      {/* Bottom Gradient Overlay */}
      <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none z-10" />

      {/* Mute Button (Top Right) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleMute();
        }}
        className="absolute top-4 right-4 p-2.5 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition-colors z-20 cursor-pointer shadow-md"
        aria-label={isMuted ? "Unmute reel" : "Mute reel"}
      >
        {isMuted ? (
          <VolumeX className="w-5 h-5 drop-shadow" />
        ) : (
          <Volume2 className="w-5 h-5 drop-shadow" />
        )}
      </button>

      {/* Central Play/Pause Flash Icon */}
      <AnimatePresence>
        {showPlayIcon && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.3 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
          >
            <div className="p-4 rounded-full bg-black/50 backdrop-blur-sm text-white">
              {iconType === "play" ? (
                <Play className="w-10 h-10 fill-white" />
              ) : (
                <Pause className="w-10 h-10 fill-white" />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Double Tap Floating Heart Burst */}
      <AnimatePresence>
        {showHeartBurst && (
          <motion.div
            initial={{ opacity: 0, scale: 0.3, y: 0 }}
            animate={{ opacity: 1, scale: 1.2, y: -20 }}
            exit={{ opacity: 0, scale: 1.6, y: -60 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
          >
            <Heart className="w-24 h-24 text-red-500 fill-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.7)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Overlays */}
      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between z-20 pointer-events-none">
        {/* Author & Audio Info */}
        <ReelInfo reel={reel} />

        {/* Action Buttons Column */}
        <ReelActions
          reel={reel}
          onOpenComments={() => setShowComments(true)}
        />
      </div>

      {/* Thin Bottom Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-30 overflow-hidden pointer-events-none">
        <div
          className="h-full bg-white transition-[width] duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Slide-Up Comments Drawer */}
      <ReelCommentsPanel
        reel={reel}
        isOpen={showComments}
        onClose={() => setShowComments(false)}
      />
    </div>
  );
};
