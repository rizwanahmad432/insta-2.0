"use client";

import React, { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { usePostDetail } from "@/hooks/use-post-detail";
import { PostDetailView } from "@/components/post/post-detail-view";
import { ErrorState } from "@/components/shared/error-state";

interface PostPermalinkPageProps {
  params: Promise<{ postId: string }>;
}

export default function PostPermalinkPage({ params }: PostPermalinkPageProps) {
  const { postId } = use(params);
  const router = useRouter();
  const { data: post, isLoading, error, refetch } = usePostDetail(postId);

  return (
    <div className="w-full max-w-[935px] mx-auto px-0 sm:px-4 py-2 sm:py-6">
      {/* Top back navigation on mobile */}
      <div className="flex items-center gap-3 px-4 py-2 mb-2 sm:hidden border-b border-border/40">
        <button
          onClick={() => router.back()}
          className="p-1 -ml-1 text-foreground/80 hover:text-foreground transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <span className="font-semibold text-base">Post</span>
      </div>

      {isLoading && (
        <div className="flex flex-col md:flex-row w-full border border-border/60 rounded-none sm:rounded-xl overflow-hidden bg-card shadow-sm min-h-[500px]">
          {/* Media placeholder */}
          <div className="w-full md:w-[60%] aspect-square bg-muted/40 animate-pulse" />
          {/* Details placeholder */}
          <div className="w-full md:w-[40%] p-4 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted/60 animate-pulse shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-4 w-28 bg-muted/60 rounded animate-pulse" />
                <div className="h-3 w-16 bg-muted/50 rounded animate-pulse" />
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <div className="h-4 w-full bg-muted/60 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-muted/50 rounded animate-pulse" />
            </div>
            <div className="mt-auto space-y-3 pt-6 border-t border-border/40">
              <div className="flex gap-3">
                <div className="h-6 w-6 rounded bg-muted/60 animate-pulse" />
                <div className="h-6 w-6 rounded bg-muted/60 animate-pulse" />
                <div className="h-6 w-6 rounded bg-muted/60 animate-pulse" />
              </div>
              <div className="h-4 w-20 bg-muted/60 rounded animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {error && !isLoading && (
        <div className="py-12">
          <ErrorState
            message="Post not found or unavailable. It may have been deleted or made private."
            onRetry={() => refetch()}
          />
        </div>
      )}

      {post && !isLoading && (
        <PostDetailView post={post} />
      )}
    </div>
  );
}
