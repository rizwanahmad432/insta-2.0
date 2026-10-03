"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface SearchNoResultsProps {
  query: string;
  className?: string;
}

export const SearchNoResults: React.FC<SearchNoResultsProps> = ({
  query,
  className,
}) => {
  return (
    <div className={cn("flex flex-col items-center py-16 gap-3", className)}>
      <div className="text-4xl">🔍</div>
      <p className="text-foreground font-semibold">
        No results for &quot;{query}&quot;
      </p>
      <p className="text-muted-foreground text-sm">
        Try different keywords
      </p>
    </div>
  );
};
