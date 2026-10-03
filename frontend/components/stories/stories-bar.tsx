"use client";

import React, { useState } from "react";
import { useStoriesFeed, StoryGroup } from "@/hooks/use-stories-feed";
import { AddStoryButton } from "./add-story-button";
import { StoryRing } from "./story-ring";
import { StoryViewer } from "./story-viewer";
import { StoryUploadModal } from "./story-upload-modal";
import { useAuthStore } from "@/store/auth.store";

export function StoriesBar() {
  const currentUser = useAuthStore((state) => state.user);
  const { data: storyGroups = [], isLoading } = useStoriesFeed();

  const [activeViewerGroupIndex, setActiveViewerGroupIndex] = useState<number | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  // Ensure storyGroups is always a safe array
  const safeStoryGroups: StoryGroup[] = Array.isArray(storyGroups)
    ? storyGroups
    : [];

  // Find current user's own stories if they exist
  const ownStoryGroup = safeStoryGroups.find(
    (g) => g?.author?.id === currentUser?.id
  );

  // Other creators' stories
  const otherStoryGroups = safeStoryGroups.filter(
    (g) => g?.author?.id && g.author.id !== currentUser?.id
  );

  return (
    <>
      <div className="w-full px-4 py-3 border-b border-border bg-card select-none transition-colors duration-200">
        <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide px-2">
          {/* First Item: Add / View Own Story (Always visible) */}
          <AddStoryButton
            onOpenUpload={() => setUploadModalOpen(true)}
            onViewOwnStory={() => {
              const index = safeStoryGroups.findIndex(
                (g) => g?.author?.id === currentUser?.id
              );
              if (index !== -1) setActiveViewerGroupIndex(index);
            }}
            ownStories={ownStoryGroup?.stories}
          />

          {/* Loading Skeletons */}
          {isLoading && (
            <div className="flex items-center gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 shrink-0">
                  <div className="h-14 w-14 rounded-full bg-muted animate-pulse" />
                  <div className="h-2.5 w-12 rounded-md bg-muted animate-pulse" />
                </div>
              ))}
            </div>
          )}

          {/* Stories from Following / Other Creators */}
          {otherStoryGroups.map((group) => {
            const indexInAllGroups = safeStoryGroups.findIndex(
              (g) => g?.author?.id === group?.author?.id
            );

            return (
              <StoryRing
                key={group.author.id}
                author={group.author}
                stories={group.stories}
                hasUnviewed={group.hasUnviewed}
                onClick={() => setActiveViewerGroupIndex(indexInAllGroups)}
              />
            );
          })}
        </div>
      </div>

      {/* Full-screen Story Viewer Overlay */}
      {activeViewerGroupIndex !== null && (
        <StoryViewer
          storyGroups={storyGroups}
          initialGroupIndex={activeViewerGroupIndex}
          onClose={() => setActiveViewerGroupIndex(null)}
        />
      )}

      {/* Story Upload Modal */}
      <StoryUploadModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
      />
    </>
  );
}
