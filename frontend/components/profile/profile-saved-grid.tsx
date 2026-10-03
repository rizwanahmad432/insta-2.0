"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bookmark, Lock } from "lucide-react";
import { useSavedPosts } from "@/hooks/use-saved-posts";
import { ExplorePost } from "@/hooks/use-explore";
import { ExplorePostTile } from "@/components/explore/explore-post-tile";
import { PostModal } from "@/components/post/post-modal";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";

export const ProfileSavedGrid: React.FC = () => {
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useSavedPosts();

  const [selectedPost, setSelectedPost] = useState<ExplorePost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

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

  const savedPosts: ExplorePost[] =
    data?.pages.flatMap((page) => page.data) || [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 py-4">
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
          message={error?.message || "Failed to load saved posts."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 py-2">
      {/* Privacy Notice Banner */}
      <div className="flex items-center justify-center gap-1.5 py-2 text-xs text-muted-foreground">
        <Lock className="w-3.5 h-3.5" />
        <span>Only you can see what you&apos;ve saved</span>
      </div>

      {savedPosts.length === 0 ? (
        <div className="py-16">
          <EmptyState
            icon={<Bookmark className="w-12 h-12 stroke-[1.5]" />}
            title="Save Photos and Videos"
            description="Save items that you want to see again. No one is notified, and only you can see what you've saved."
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-1 md:gap-1.5">
            {savedPosts.map((post) => (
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
        </>
      )}

      <PostModal
        post={selectedPost}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPost(null);
        }}
      />
    </div>
  );
};
