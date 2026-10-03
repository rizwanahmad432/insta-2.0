"use client";

import React, { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useReel, useRecordReelView } from "@/hooks/use-reel";
import { ReelPlayer } from "@/components/reels/reel-player";
import { ErrorState } from "@/components/shared/error-state";

interface ReelDetailPageProps {
  params: Promise<{ reelId: string }>;
}

export default function ReelDetailPage({ params }: ReelDetailPageProps) {
  const { reelId } = use(params);
  const router = useRouter();

  const { data: reel, isLoading, error, refetch } = useReel(reelId);
  const { mutate: recordView } = useRecordReelView();

  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Load mute preference
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedMute = localStorage.getItem("reels_muted");
      if (storedMute !== null) {
        setIsMuted(storedMute === "true");
      }
    }
  }, []);

  // Record view on mount
  useEffect(() => {
    if (reelId) {
      recordView(reelId);
    }
  }, [reelId, recordView]);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("reels_muted", String(next));
      }
      return next;
    });
  };

  return (
    <div className="w-full max-w-[500px] mx-auto min-h-[calc(100vh-6rem)] flex flex-col items-center justify-center py-2 sm:py-4 px-2">
      {/* Top back navigation header */}
      <div className="w-full flex items-center justify-between pb-3 px-2">
        <button
          onClick={() => {
            if (window.history.length > 2) {
              router.back();
            } else {
              router.push("/reels");
            }
          }}
          className="flex items-center gap-2 text-sm font-semibold text-foreground/80 hover:text-foreground transition-colors cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <Link
          href="/reels"
          className="text-xs font-semibold text-primary hover:underline"
        >
          Explore Reels
        </Link>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center h-[580px] w-full gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground">Loading reel...</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="py-12 w-full">
          <ErrorState
            message="Reel not found or unavailable. It may have been removed or made private."
            onRetry={() => refetch()}
          />
        </div>
      )}

      {reel && !isLoading && (
        <div className="w-full h-[calc(100vh-8rem)] max-h-[780px] min-h-[500px] flex items-center justify-center">
          <ReelPlayer
            reel={reel}
            isActive={true}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        </div>
      )}
    </div>
  );
}
