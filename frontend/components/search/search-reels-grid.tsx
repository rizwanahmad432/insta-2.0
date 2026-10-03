"use client";

import React from "react";
import { useSearch } from "@/hooks/use-search";
import { ReelItem } from "@/hooks/use-explore-reels";
import { ExploreReelTile } from "@/components/explore/explore-reel-tile";
import { SearchNoResults } from "./search-no-results";
import { ErrorState } from "@/components/shared/error-state";

interface SearchReelsGridProps {
  query: string;
}

export const SearchReelsGrid: React.FC<SearchReelsGridProps> = ({ query }) => {
  const { data, isLoading, isError, error, refetch } = useSearch(query, "reels");

  const reels: ReelItem[] = (data as { data: ReelItem[] })?.data || [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2 md:gap-3 py-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="w-full aspect-[9/16] rounded-2xl bg-muted animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-8">
        <ErrorState
          message={error?.message || "Failed to search reels."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (reels.length === 0) {
    return <SearchNoResults query={query} />;
  }

  return (
    <div className="grid grid-cols-3 gap-2 md:gap-3 py-2">
      {reels.map((reel) => (
        <ExploreReelTile key={reel.id} reel={reel} className="w-full" />
      ))}
    </div>
  );
};
