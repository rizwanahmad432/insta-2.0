"use client";

import React from "react";

export const ProfileSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-[935px] mx-auto px-4 py-4 space-y-6">
      {/* DESKTOP HEADER SKELETON */}
      <div className="hidden sm:grid grid-cols-3 gap-8 py-8 items-center">
        <div className="flex justify-center">
          <div className="w-[150px] h-[150px] rounded-full bg-muted animate-pulse" />
        </div>
        <div className="col-span-2 space-y-5">
          <div className="h-6 w-48 bg-muted rounded-lg animate-pulse" />
          <div className="flex gap-8">
            <div className="h-4 w-20 bg-muted rounded animate-pulse" />
            <div className="h-4 w-24 bg-muted rounded animate-pulse" />
            <div className="h-4 w-24 bg-muted rounded animate-pulse" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-32 bg-muted rounded animate-pulse" />
            <div className="h-3.5 w-64 bg-muted rounded animate-pulse" />
            <div className="h-3.5 w-40 bg-muted rounded animate-pulse" />
          </div>
        </div>
      </div>

      {/* MOBILE HEADER SKELETON */}
      <div className="sm:hidden space-y-4 py-2">
        <div className="flex items-center gap-6">
          <div className="w-[77px] h-[77px] rounded-full bg-muted animate-pulse shrink-0" />
          <div className="flex-1 grid grid-cols-3 gap-2">
            <div className="h-8 bg-muted rounded animate-pulse" />
            <div className="h-8 bg-muted rounded animate-pulse" />
            <div className="h-8 bg-muted rounded animate-pulse" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-4 w-36 bg-muted rounded animate-pulse" />
          <div className="h-3.5 w-52 bg-muted rounded animate-pulse" />
        </div>
      </div>

      {/* TABS SKELETON */}
      <div className="border-t border-border py-3 flex justify-center gap-8">
        <div className="h-4 w-16 bg-muted rounded animate-pulse" />
        <div className="h-4 w-16 bg-muted rounded animate-pulse" />
        <div className="h-4 w-16 bg-muted rounded animate-pulse" />
      </div>

      {/* GRID SKELETON */}
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 py-2">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square w-full bg-muted animate-pulse rounded-xs"
          />
        ))}
      </div>
    </div>
  );
};
