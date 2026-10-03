"use client";

import React from "react";
import { ExploreReelsRow } from "@/components/explore/explore-reels-row";
import { ExploreGrid } from "@/components/explore/explore-grid";

export default function ExplorePage() {
  return (
    <div className="w-full max-w-[935px] mx-auto px-2 sm:px-4 py-4 space-y-4 h-full overflow-y-auto scrollbar-hide">
      {/* Header */}
      <div className="px-1 pt-2 pb-1 space-y-1">
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          Explore
        </h1>
        <p className="text-sm text-muted-foreground">
          Discover photos, videos, and reels from people around the world
        </p>
      </div>

      {/* 1. Trending Reels Row */}
      <ExploreReelsRow />

      {/* 2. Main Masonry Explore Grid */}
      <ExploreGrid />
    </div>
  );
}
