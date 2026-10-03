"use client";

import React, { useEffect, useRef } from "react";
import { Clapperboard } from "lucide-react";
import { useProfileReels } from "@/hooks/use-profile-reels";
import { ReelItem } from "@/hooks/use-explore-reels";
import { ExploreReelTile } from "@/components/explore/explore-reel-tile";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ProfileReelsGridProps {
  userId: string;
  isOwnProfile: boolean;
}

export const ProfileReelsGrid: React.FC<ProfileReelsGridProps> = ({
  userId,
  isOwnProfile,
}) => {
  const router = useRouter();
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useProfileReels(userId);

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

  const reels: ReelItem[] =
    data?.pages.flatMap((page) => page.data) || [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2 md:gap-3 py-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="w-full aspect-[9/16] rounded-2xl bg-muted animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-12">
        <ErrorState
          message={error?.message || "Failed to load reels."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (reels.length === 0) {
    return (
      <div className="py-16">
        <EmptyState
          icon={<Clapperboard className="w-12 h-12 stroke-[1.5]" />}
          title={isOwnProfile ? "Create Reels" : "No Reels Yet"}
          description={
            isOwnProfile
              ? "Capture and share immersive vertical videos with your friends."
              : "This user hasn't posted any reels yet."
          }
          action={
            isOwnProfile ? (
              <Button
                onClick={() => router.push("/reels")}
                className="h-10 px-5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white shadow-md shadow-pink-500/20 cursor-pointer"
              >
                Create your first reel
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2 md:gap-3 py-4">
        {reels.map((reel) => (
          <ExploreReelTile key={reel.id} reel={reel} className="w-full" />
        ))}
      </div>

      {/* Infinite Scroll Sentinel */}
      <div ref={sentinelRef} className="py-6 flex justify-center">
        {isFetchingNextPage && (
          <div className="grid grid-cols-3 gap-2 md:gap-3 w-full">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="w-full aspect-[9/16] rounded-2xl bg-muted animate-pulse"
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};
