"use client";

import React, { useState, useEffect, useRef } from "react";
import { useExplore, ExplorePost } from "@/hooks/use-explore";
import { ExplorePostTile } from "./explore-post-tile";
import { PostModal } from "@/components/post/post-modal";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

// Determine tile sizing in the repeating 7-pattern
const getTileSize = (index: number): "sm" | "tall" | "wide" => {
  const mod = index % 7;
  if (mod === 2) return "tall"; // 3rd item is tall (spans 2 rows on right)
  if (mod === 5) return "wide"; // 6th item is wide (spans 2 cols on left)
  return "sm";
};

export const ExploreGrid: React.FC = () => {
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useExplore();

  const [selectedPost, setSelectedPost] = useState<ExplorePost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // IntersectionObserver for infinite scrolling
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold: 0.1, rootMargin: "300px" }
    );

    const currentRef = sentinelRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handlePostClick = (post: ExplorePost) => {
    setSelectedPost(post);
    setIsModalOpen(true);
  };

  const allPosts: ExplorePost[] =
    data?.pages.flatMap((page) => page.data) || [];

  // 1. Initial Skeleton Loading State (14 tiles)
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 auto-rows-[130px] sm:auto-rows-[180px] md:auto-rows-[240px] pb-16">
        {Array.from({ length: 14 }).map((_, i) => {
          const size = getTileSize(i);
          return (
            <div
              key={i}
              className={cn(
                "w-full h-full bg-muted animate-pulse rounded-xs",
                size === "tall" && "row-span-2",
                size === "wide" && "col-span-2"
              )}
            />
          );
        })}
      </div>
    );
  }

  // 2. Error State
  if (isError) {
    return (
      <div className="py-12">
        <ErrorState
          message={error?.message || "Failed to load explore feed."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  // 3. Empty State
  if (allPosts.length === 0) {
    return (
      <div className="py-16">
        <EmptyState
          icon={<Compass className="h-12 w-12 stroke-[1.5]" />}
          title="No explore posts yet"
          description="Photos and videos shared by creators from around the world will appear here."
        />
      </div>
    );
  }

  return (
    <>
      {/* 3-Column Masonry CSS Grid */}
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 auto-rows-[130px] sm:auto-rows-[180px] md:auto-rows-[240px] pb-10">
        {allPosts.map((post, index) => {
          const size = getTileSize(index);
          return (
            <ExplorePostTile
              key={post.id}
              post={post}
              size={size}
              priority={index < 6}
              onClick={() => handlePostClick(post)}
            />
          );
        })}
      </div>

      {/* Infinite Scroll Sentinel */}
      <div ref={sentinelRef} className="py-6 flex justify-center">
        {isFetchingNextPage && (
          <div className="grid grid-cols-3 gap-1 md:gap-1.5 w-full auto-rows-[130px] sm:auto-rows-[180px] md:auto-rows-[240px]">
            {Array.from({ length: 7 }).map((_, i) => {
              const size = getTileSize(i);
              return (
                <div
                  key={i}
                  className={cn(
                    "w-full h-full bg-muted animate-pulse rounded-xs",
                    size === "tall" && "row-span-2",
                    size === "wide" && "col-span-2"
                  )}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Post Modal */}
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
