"use client";

import React from "react";
import { useSearch, SearchHashtag } from "@/hooks/use-search";
import { HashtagSearchCard } from "./hashtag-search-card";
import { SearchNoResults } from "./search-no-results";
import { ErrorState } from "@/components/shared/error-state";

interface SearchHashtagsListProps {
  query: string;
}

export const SearchHashtagsList: React.FC<SearchHashtagsListProps> = ({
  query,
}) => {
  const { data, isLoading, isError, error, refetch } = useSearch(
    query,
    "hashtags"
  );

  const hashtags: SearchHashtag[] =
    (data as { data: SearchHashtag[] })?.data || [];

  if (isLoading) {
    return (
      <div className="space-y-2 py-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border animate-pulse"
          >
            <div className="w-11 h-11 rounded-full bg-muted shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-32 bg-muted rounded" />
              <div className="h-3 w-20 bg-muted rounded" />
            </div>
            <div className="w-4 h-4 rounded-full bg-muted shrink-0" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-8">
        <ErrorState
          message={error?.message || "Failed to search hashtags."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (hashtags.length === 0) {
    return <SearchNoResults query={query} />;
  }

  return (
    <div className="space-y-1 py-1">
      {hashtags.map((hashtag) => (
        <HashtagSearchCard key={hashtag.id} hashtag={hashtag} />
      ))}
    </div>
  );
};
