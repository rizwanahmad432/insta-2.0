"use client"

import React from "react"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export interface StoryItem {
  id: string | number
  name: string
  avatar: string
  hasUnseen?: boolean
  isUser?: boolean
}

export interface StoryPreviewProps {
  stories: StoryItem[]
  className?: string
  onSelect?: (story: StoryItem) => void
}

export function StoryPreview({ stories, className, onSelect }: StoryPreviewProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 overflow-x-auto py-2 px-1 no-scrollbar select-none",
        className
      )}
    >
      {stories.map((story) => (
        <button
          key={story.id}
          onClick={() => onSelect?.(story)}
          className="group flex flex-col items-center gap-1.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1"
        >
          <div className="relative">
            <Avatar
              src={story.avatar}
              alt={story.name}
              size="lg"
              hasStory={!story.isUser}
              storySeen={!story.hasUnseen}
              fallback={story.name}
              className="transition-transform duration-300 group-hover:scale-105"
            />
            {story.isUser && (
              <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-white text-[11px] font-bold border-2 border-background shadow-sm">
                +
              </span>
            )}
          </div>
          <span className="max-w-[62px] truncate text-[11px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">
            {story.name}
          </span>
        </button>
      ))}
    </div>
  )
}
