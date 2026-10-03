"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Music } from "lucide-react";
import { ReelItem } from "@/hooks/use-reels-feed";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { FollowButton } from "@/components/profile/follow-button";
import { useAuthStore } from "@/store/auth.store";

interface ReelInfoProps {
  reel: ReelItem;
}

export const ReelInfo: React.FC<ReelInfoProps> = ({ reel }) => {
  const currentUser = useAuthStore((state) => state.user);
  const isOwnReel = currentUser?.id === reel.author?.id;
  const [isExpanded, setIsExpanded] = useState(false);

  const audioDisplay =
    reel.audioName || `Original audio · ${reel.author?.username || "creator"}`;

  // Helper to render caption with hashtag links
  const renderCaptionWithHashtags = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        const tag = part.slice(1);
        return (
          <Link
            key={index}
            href={`/hashtag/${tag}`}
            onClick={(e) => e.stopPropagation()}
            className="font-medium text-white/90 hover:underline"
          >
            {part}
          </Link>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col gap-2 max-w-[80%] text-white drop-shadow-md select-none pointer-events-auto">
      {/* Author Bar */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <Link
          href={`/profile/${reel.author?.username}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1.5 hover:opacity-90 transition-opacity"
        >
          <span className="font-semibold text-sm sm:text-base text-white drop-shadow">
            {reel.author?.username}
          </span>
          {reel.author?.isVerifiedBadge && <VerifiedBadge size="sm" />}
        </Link>

        {/* Follow button if not own reel */}
        {!isOwnReel && reel.author?.id && (
          <>
            <span className="text-white/60 text-xs">•</span>
            <FollowButton
              userId={reel.author.id}
              username={reel.author.username}
              className="h-7 px-3 text-xs bg-transparent border border-white/60 hover:border-white text-white hover:bg-white/20 rounded-lg shadow-none"
            />
          </>
        )}
      </div>

      {/* Caption with "more" toggle */}
      {reel.caption && (
        <div className="text-xs sm:text-sm text-white/95 leading-snug">
          <p
            className={
              isExpanded
                ? "whitespace-pre-wrap break-words"
                : "line-clamp-2 break-words"
            }
          >
            {renderCaptionWithHashtags(reel.caption)}
          </p>
          {reel.caption.length > 75 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded((prev) => !prev);
              }}
              className="text-xs font-semibold text-white/70 hover:text-white mt-0.5 cursor-pointer"
            >
              {isExpanded ? "less" : "more"}
            </button>
          )}
        </div>
      )}

      {/* Audio info row */}
      <div className="flex items-center gap-2 text-xs text-white/90 mt-1 max-w-full overflow-hidden">
        <Music className="w-3.5 h-3.5 shrink-0" />
        <div className="overflow-hidden whitespace-nowrap">
          <span className="inline-block truncate font-medium">
            {audioDisplay}
          </span>
        </div>
      </div>
    </div>
  );
};
