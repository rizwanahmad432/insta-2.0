"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useHashtagPosts } from "@/hooks/use-hashtag-posts";
import { ExplorePost } from "@/hooks/use-explore";
import { ExplorePostTile } from "@/components/explore/explore-post-tile";
import { PostModal } from "@/components/post/post-modal";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Hash } from "lucide-react";

interface HashtagGridProps {
  tag: string;
  sort: "top" | "recent";
}

export const HashtagGrid: React.FC<HashtagGridProps> = ({ tag, sort }) => {
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useHashtagPosts(tag);

  const [selectedPost, setSelectedPost] = useState<ExplorePost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // IntersectionObserver for infinite scroll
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

  const rawPosts: ExplorePost[] = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  // Sort posts based on Top vs Recent
  const sortedPosts = useMemo(() => {
    const list = [...rawPosts];
    if (sort === "top") {
      return list.sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
    }
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [rawPosts, sort]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 auto-rows-fr aspect-square py-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square w-full bg-muted animate-pulse rounded-xs"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-12">
        <ErrorState
          message={error?.message || `Failed to load posts for #${tag}.`}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (sortedPosts.length === 0) {
    return (
      <div className="py-16">
        <EmptyState
          icon={<Hash className="w-12 h-12 stroke-[1.5]" />}
          title={`No posts with #${tag} yet`}
          description="Be the first to share a moment with this hashtag!"
        />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 py-4">
        {sortedPosts.map((post) => (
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

      {/* Infinite Scroll Sentinel */}
      <div ref={sentinelRef} className="py-6 flex justify-center">
        {isFetchingNextPage && (
          <div className="grid grid-cols-3 gap-1 md:gap-1.5 w-full">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square w-full bg-muted animate-pulse rounded-xs"
              />
            ))}
          </div>
        )}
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
