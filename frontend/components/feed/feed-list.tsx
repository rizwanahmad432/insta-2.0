"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Camera } from "lucide-react";
import { useFeed, PostItem } from "@/hooks/use-feed";
import { FeedPost } from "./feed-post";
import { FeedPostSkeleton } from "./feed-post-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";

export function FeedList() {
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useFeed();

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // IntersectionObserver to auto-fetch next page
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold: 0.1, rootMargin: "200px" }
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Loading Initial State (3 skeletons)
  if (isLoading) {
    return (
      <div className="w-full max-w-[470px] mx-auto space-y-4 pb-16">
        {[1, 2, 3].map((i) => (
          <FeedPostSkeleton key={i} />
        ))}
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="w-full max-w-[470px] mx-auto py-8">
        <ErrorState
          message={error?.message || "Failed to load your feed."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const allPosts: PostItem[] =
    data?.pages.flatMap((page) => page.data) || [];

  // Empty State
  if (allPosts.length === 0) {
    return (
      <div className="w-full max-w-[470px] mx-auto py-12">
        <EmptyState
          icon={<Camera className="h-10 w-10 stroke-[1.5]" />}
          title="Your feed is empty"
          description="Share photos with your friends or explore trending creators across InstaClone."
          action={
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Button
                onClick={() => window.dispatchEvent(new CustomEvent("open-create-post"))}
                className="h-11 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white font-semibold shadow-md shadow-pink-500/20 px-6 cursor-pointer"
              >
                Create your first post
              </Button>
              <Link href="/explore">
                <Button variant="outline" className="h-11 rounded-xl px-5 border-input cursor-pointer">
                  Explore Creators
                </Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[470px] mx-auto pb-20">
      {allPosts.map((post, idx) => (
        <FeedPost
          key={post.id}
          post={post}
          index={idx}
          onPostDeleted={() => refetch()}
        />
      ))}

      {/* Infinite Scroll Sentinel / Loading More Indicator */}
      <div ref={loadMoreRef} className="pt-2 flex justify-center">
        {isFetchingNextPage && (
          <div className="w-full space-y-4">
            <FeedPostSkeleton />
          </div>
        )}
      </div>
    </div>
  );
}
