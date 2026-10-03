"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { ReelItem } from "@/hooks/use-explore-reels";
import { cn } from "@/lib/utils";

interface ExploreReelTileProps {
  reel: ReelItem;
  className?: string;
}

export const ExploreReelTile: React.FC<ExploreReelTileProps> = ({
  reel,
  className,
}) => {
  const formatViews = (views: number) => {
    if (views >= 1_000_000) {
      return `${(views / 1_000_000).toFixed(1)}M`;
    }
    if (views >= 1_000) {
      return `${(views / 1_000).toFixed(1)}K`;
    }
    return views.toString();
  };

  const coverImage =
    reel.coverUrl ||
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80";

  return (
    <Link
      href={`/reels?id=${reel.id}`}
      className={cn(
        "group relative w-[160px] aspect-[9/16] shrink-0 rounded-2xl overflow-hidden cursor-pointer bg-gradient-to-tr from-purple-900 via-pink-900 to-amber-800 transition-transform duration-300 hover:scale-[1.03] shadow-md",
        className
      )}
    >
      {/* Cover Image */}
      <Image
        src={coverImage}
        alt={reel.caption || "Instagram Reel"}
        fill
        sizes="160px"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
        onError={(e) => {
          const target = e.currentTarget as HTMLImageElement;
          target.src = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80";
        }}
      />

      {/* Reel indicator icon top right */}
      <div className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-black/40 backdrop-blur-xs flex items-center justify-center text-white drop-shadow-md">
        <Play className="w-3 h-3 fill-white ml-0.5" />
      </div>

      {/* Bottom Gradient Overlay */}
      <div className="absolute inset-x-0 bottom-0 pt-16 pb-3 px-2.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end text-white z-10 transition-opacity group-hover:opacity-95">
        <div className="flex items-center gap-1 text-[11px] font-semibold text-white/90">
          <span>👁</span>
          <span>{formatViews(reel.viewsCount || 0)}</span>
        </div>
        <p className="text-xs font-bold truncate text-white drop-shadow-xs">
          @{reel.author?.username || "user"}
        </p>
      </div>
    </Link>
  );
};
