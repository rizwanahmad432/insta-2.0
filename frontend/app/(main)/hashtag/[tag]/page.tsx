"use client";

import React, { useState, use } from "react";
import { HashtagHeader } from "@/components/hashtag/hashtag-header";
import { HashtagGrid } from "@/components/hashtag/hashtag-grid";
import { useHashtagPosts } from "@/hooks/use-hashtag-posts";

export default function HashtagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = use(params);
  const cleanTag = decodeURIComponent(tag).replace(/^#/, "");

  const [sort, setSort] = useState<"top" | "recent">("top");

  const { data } = useHashtagPosts(cleanTag);
  const totalPosts = data?.pages[0]?.total;

  return (
    <div className="w-full max-w-[935px] mx-auto px-2 sm:px-4 py-2 space-y-4">
      {/* Hashtag Header */}
      <HashtagHeader
        tag={cleanTag}
        postsCount={totalPosts}
        sort={sort}
        onSortChange={setSort}
      />

      {/* Hashtag Grid */}
      <HashtagGrid tag={cleanTag} sort={sort} />
    </div>
  );
}
