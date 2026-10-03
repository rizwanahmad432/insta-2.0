"use client";

import React, { use } from "react";
import { useRouter } from "next/navigation";
import { useStoriesFeed } from "@/hooks/use-stories-feed";
import { StoryViewer } from "@/components/stories/story-viewer";
import { Loader2 } from "lucide-react";

export default function UserStoryPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const router = useRouter();
  const { userId } = use(params);
  const { data: storyGroups = [], isLoading } = useStoriesFeed();

  const targetIndex = storyGroups.findIndex(
    (group) => group.author.id === userId || group.author.username === userId
  );

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 text-white animate-spin" />
      </div>
    );
  }

  if (targetIndex === -1 || storyGroups.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white space-y-4">
        <p className="text-sm font-semibold">Story not found or expired.</p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="rounded-xl bg-white/20 px-4 py-2 text-xs font-bold text-white hover:bg-white/30"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <StoryViewer
      storyGroups={storyGroups}
      initialGroupIndex={targetIndex}
      onClose={() => router.push("/")}
    />
  );
}
