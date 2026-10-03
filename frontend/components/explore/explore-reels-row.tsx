"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useExploreReels } from "@/hooks/use-explore-reels";
import { ExploreReelTile } from "./explore-reel-tile";

export const ExploreReelsRow: React.FC = () => {
  const { data, isLoading } = useExploreReels();

  const reels = data?.data || [];

  if (!isLoading && reels.length === 0) {
    return null;
  }

  return (
    <div className="w-full space-y-3 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold tracking-wider uppercase bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">
            🎬 Trending Reels
          </span>
        </div>
        <Link
          href="/reels"
          className="group inline-flex items-center gap-0.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>See all</span>
          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Horizontal Scroll Track */}
      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2 pt-1 px-1 -mx-1 snap-x">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="w-[160px] aspect-[9/16] shrink-0 rounded-2xl bg-muted animate-pulse"
            />
          ))
        ) : (
          reels.map((reel) => (
            <ExploreReelTile key={reel.id} reel={reel} className="snap-start" />
          ))
        )}
      </div>
    </div>
  );
};
