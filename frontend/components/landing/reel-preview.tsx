import React from "react"
import { Heart, MessageCircle, Send, Music2, Volume2, Bookmark, CheckCircle2 } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export interface ReelPreviewProps {
  creator: {
    name: string
    username: string
    avatar: string
    verified?: boolean
  }
  caption: string
  audioTitle: string
  likes: string
  comments: string
  image: string
  className?: string
}

export function ReelPreview({
  creator,
  caption,
  audioTitle,
  likes,
  comments,
  image,
  className,
}: ReelPreviewProps) {
  return (
    <div
      className={cn(
        "group relative aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-[32px] border-[5px] border-foreground/10 bg-black shadow-2xl transition-all duration-300 hover:shadow-primary/20",
        className
      )}
    >
      {/* Media Image / Background */}
      <img
        src={image}
        alt={caption}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {/* Dark Subtle Vignette & Gradient Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/85" />

      {/* Top Controls Bar */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between text-white">
        <span className="text-xs font-bold tracking-wider uppercase opacity-80">Reels</span>
        <button
          aria-label="Toggle Sound"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition-transform hover:scale-110 active:scale-95 text-white"
        >
          <Volume2 className="h-4 w-4" />
        </button>
      </div>

      {/* Right Side Action Bar */}
      <div className="absolute right-3 bottom-20 flex flex-col items-center gap-5 text-white">
        {/* Like */}
        <div className="flex flex-col items-center gap-1">
          <button
            aria-label="Like reel"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition-transform hover:scale-110 active:scale-90"
          >
            <Heart className="h-5 w-5 text-white transition-colors hover:text-primary hover:fill-primary" />
          </button>
          <span className="text-[11px] font-bold drop-shadow">{likes}</span>
        </div>

        {/* Comment */}
        <div className="flex flex-col items-center gap-1">
          <button
            aria-label="Comment on reel"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition-transform hover:scale-110 active:scale-90"
          >
            <MessageCircle className="h-5 w-5 text-white" />
          </button>
          <span className="text-[11px] font-bold drop-shadow">{comments}</span>
        </div>

        {/* Share */}
        <button
          aria-label="Share reel"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition-transform hover:scale-110 active:scale-90"
        >
          <Send className="h-5 w-5 text-white" />
        </button>

        {/* Bookmark */}
        <button
          aria-label="Bookmark reel"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition-transform hover:scale-110 active:scale-90"
        >
          <Bookmark className="h-5 w-5 text-white" />
        </button>
      </div>

      {/* Bottom Creator & Audio Details */}
      <div className="absolute bottom-4 left-4 right-16 text-white text-left">
        {/* Creator Row */}
        <div className="flex items-center gap-2.5">
          <Avatar
            src={creator.avatar}
            alt={creator.name}
            size="sm"
            hasStory={true}
            fallback={creator.name}
          />
          <div className="flex items-center gap-1">
            <span className="text-sm font-bold text-white hover:underline cursor-pointer">
              {creator.username}
            </span>
            {creator.verified && (
              <CheckCircle2 className="h-3.5 w-3.5 fill-primary text-white" />
            )}
          </div>
          <button className="ml-1 rounded-full border border-white/60 bg-white/20 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-sm hover:bg-white hover:text-black transition-all">
            Follow
          </button>
        </div>

        {/* Caption */}
        <p className="mt-2 text-xs text-white/95 leading-snug line-clamp-2 drop-shadow">
          {caption}
        </p>

        {/* Audio Track Tag with soundwave indicator */}
        <div className="mt-2.5 flex items-center gap-2 text-[11px] font-medium text-white/90">
          <Music2 className="h-3.5 w-3.5 shrink-0 animate-pulse" />
          <span className="truncate">{audioTitle}</span>
          <div className="flex items-center gap-0.5 ml-1">
            <span className="h-2 w-0.5 bg-white/80 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="h-3.5 w-0.5 bg-white rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="h-2 w-0.5 bg-white/80 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      </div>
    </div>
  )
}
