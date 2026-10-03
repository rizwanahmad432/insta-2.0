import React from "react";

export function FeedPostSkeleton() {
  return (
    <div className="w-full rounded-xl border border-border bg-card overflow-hidden shadow-xs select-none">
      {/* Header Skeleton */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="h-10 w-10 rounded-full bg-muted animate-pulse shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3.5 w-28 rounded-md bg-muted animate-pulse" />
          <div className="h-2.5 w-16 rounded-md bg-muted animate-pulse" />
        </div>
        <div className="h-4 w-6 rounded-md bg-muted animate-pulse" />
      </div>

      {/* Media Skeleton */}
      <div className="aspect-square w-full bg-muted animate-pulse" />

      {/* Actions Bar Skeleton */}
      <div className="px-4 py-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-6 w-6 rounded-full bg-muted animate-pulse" />
            <div className="h-6 w-6 rounded-full bg-muted animate-pulse" />
            <div className="h-6 w-6 rounded-full bg-muted animate-pulse" />
          </div>
          <div className="h-6 w-6 rounded-md bg-muted animate-pulse" />
        </div>

        {/* Lines */}
        <div className="space-y-2">
          <div className="h-3 w-24 rounded-md bg-muted animate-pulse" />
          <div className="h-3 w-4/5 rounded-md bg-muted animate-pulse" />
          <div className="h-2.5 w-1/3 rounded-md bg-muted animate-pulse" />
        </div>
      </div>
    </div>
  );
}
