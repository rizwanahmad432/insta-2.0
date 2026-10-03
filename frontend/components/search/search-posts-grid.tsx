"use client";

import React, { useState } from "react";
import { useSearch } from "@/hooks/use-search";
import { ExplorePost } from "@/hooks/use-explore";
import { ExplorePostTile } from "@/components/explore/explore-post-tile";
import { PostModal } from "@/components/post/post-modal";
import { SearchNoResults } from "./search-no-results";
import { ErrorState } from "@/components/shared/error-state";

interface SearchPostsGridProps {
  query: string;
}

export const SearchPostsGrid: React.FC<SearchPostsGridProps> = ({ query }) => {
  const { data, isLoading, isError, error, refetch } = useSearch(query, "posts");

  const [selectedPost, setSelectedPost] = useState<ExplorePost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const posts: ExplorePost[] = (data as { data: ExplorePost[] })?.data || [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 auto-rows-fr aspect-square py-2">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square w-full bg-muted animate-pulse rounded-md"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-8">
        <ErrorState
          message={error?.message || "Failed to search posts."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (posts.length === 0) {
    return <SearchNoResults query={query} />;
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 py-2">
        {posts.map((post) => (
          <div key={post.id} className="aspect-square w-full">
            <ExplorePostTile
              post={post}
              size="sm"
              onClick={() => {
                setSelectedPost(post);
                setIsModalOpen(true);
              }}
            />
          </div>
        ))}
      </div>

      <PostModal
        post={selectedPost}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPost(null);
        }}
      />
    </>
  );
};
