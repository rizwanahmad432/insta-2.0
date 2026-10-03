"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Film, Plus, Loader2 } from "lucide-react";
import { useReelsFeed, ReelItem } from "@/hooks/use-reels-feed";
import { useRecordReelView } from "@/hooks/use-reel";
import { ReelPlayer } from "./reel-player";
import { CreateReelModal } from "./create-reel-modal";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";

export const ReelsFeed: React.FC = () => {
  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useReelsFeed();

  const { mutate: recordView } = useRecordReelView();

  const containerRef = useRef<HTMLDivElement>(null);
  const reelRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const viewedReelsRef = useRef<Set<string>>(new Set());

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);

  // Load mute preference from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedMute = localStorage.getItem("reels_muted");
      if (storedMute !== null) {
        setIsMuted(storedMute === "true");
      }
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("reels_muted", String(next));
      }
      return next;
    });
  }, []);

  // Flatten all reels from infinite pages
  const allReels: ReelItem[] =
    data?.pages.flatMap((page) => page.data || []) || [];

  // IntersectionObserver to detect which reel is in the center/in-view
  useEffect(() => {
    if (allReels.length === 0) return;

    const observerOptions = {
      root: containerRef.current,
      threshold: 0.65,
    };

    const handleIntersect: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const reelId = entry.target.getAttribute("data-reel-id");
          if (!reelId) return;

          const index = allReels.findIndex((r) => r.id === reelId);
          if (index !== -1) {
            setActiveIndex(index);

            // Record view once per reel session
            if (!viewedReelsRef.current.has(reelId)) {
              viewedReelsRef.current.add(reelId);
              recordView(reelId);
            }

            // Fetch next page if nearing the end (last or second-to-last)
            if (index >= allReels.length - 2 && hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, observerOptions);

    reelRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [allReels, hasNextPage, isFetchingNextPage, fetchNextPage, recordView]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-6rem)] w-full gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium">
          Loading reels...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-6rem)] w-full px-4">
        <ErrorState
          message="Could not load reels feed. Please check your connection."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (allReels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-6rem)] w-full px-4">
        <EmptyState
          icon={<Film className="h-8 w-8 stroke-[1.5]" />}
          title="No Reels Yet"
          description="Be the first to share an engaging short video with the community!"
          action={
            <button
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Reel</span>
            </button>
          }
        />
        <CreateReelModal
          isOpen={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden flex justify-center">
      {/* Floating Create Reel Button */}
      <button
        onClick={() => setCreateModalOpen(true)}
        className="fixed top-20 right-6 md:right-10 z-40 flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-xs font-semibold border border-white/20 shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span className="hidden sm:inline">Create Reel</span>
      </button>

      {/* Snap Scroll Container */}
      <div
        ref={containerRef}
        className="w-full h-screen overflow-y-scroll snap-y snap-mandatory scrollbar-hide flex flex-col items-center"
      >
        {allReels.map((reel, index) => {
          const isActive = index === activeIndex;

          return (
            <div
              key={reel.id}
              ref={(el) => {
                if (el) reelRefs.current.set(reel.id, el);
                else reelRefs.current.delete(reel.id);
              }}
              data-reel-id={reel.id}
              className="w-full h-screen snap-start snap-always shrink-0 flex items-center justify-center p-0 md:p-2"
            >
              <ReelPlayer
                reel={reel}
                isActive={isActive}
                isMuted={isMuted}
                onToggleMute={handleToggleMute}
              />
            </div>
          );
        })}

        {isFetchingNextPage && (
          <div className="py-6 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Create Reel Modal */}
      <CreateReelModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </div>
  );
};
