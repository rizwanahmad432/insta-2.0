"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SearchHashtag } from "@/hooks/use-search";
import { cn } from "@/lib/utils";

interface HashtagSearchCardProps {
  hashtag: SearchHashtag;
  className?: string;
}

export const HashtagSearchCard: React.FC<HashtagSearchCardProps> = ({
  hashtag,
  className,
}) => {
  const tagName = hashtag.name.replace(/^#/, "");

  const formatPostsCount = (count: number) => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <Link
      href={`/hashtag/${tagName}`}
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-all duration-200 group cursor-pointer",
        className
      )}
    >
      {/* Gradient Circle with # */}
      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center font-bold text-lg text-white shrink-0 shadow-sm shadow-pink-500/20">
        #
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm text-foreground truncate group-hover:underline">
          #{tagName}
        </p>
        <p className="text-xs text-muted-foreground pt-0.5">
          {formatPostsCount(hashtag.postsCount || 0)} posts
        </p>
      </div>

      {/* Chevron Right */}
      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-transform group-hover:translate-x-0.5 shrink-0" />
    </Link>
  );
};
