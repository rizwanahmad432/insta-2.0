"use client"

import React, { useState } from "react"
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, CheckCircle2 } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export interface SocialPostPreviewProps {
  author: {
    name: string
    username: string
    avatar: string
    location?: string
    verified?: boolean
  }
  image: string
  caption: string
  initialLikes?: number
  commentsCount?: number
  timeAgo?: string
  className?: string
  interactive?: boolean
}

export function SocialPostPreview({
  author,
  image,
  caption,
  initialLikes = 2481,
  commentsCount = 184,
  timeAgo = "2 HOURS AGO",
  className,
  interactive = true,
}: SocialPostPreviewProps) {
  const [likes, setLikes] = useState(initialLikes)
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [heartBurst, setHeartBurst] = useState(false)

  const handleToggleLike = () => {
    if (!interactive) return
    if (!isLiked) {
      setLikes((prev) => prev + 1)
      setIsLiked(true)
      setHeartBurst(true)
      setTimeout(() => setHeartBurst(false), 800)
    } else {
      setLikes((prev) => prev - 1)
      setIsLiked(false)
    }
  }

  const handleDoubleTap = () => {
    if (!interactive) return
    if (!isLiked) {
      setLikes((prev) => prev + 1)
      setIsLiked(true)
    }
    setHeartBurst(true)
    setTimeout(() => setHeartBurst(false), 800)
  }

  return (
    <article
      className={cn(
        "overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl transition-all duration-300",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
        <div className="flex items-center gap-3">
          <Avatar
            src={author.avatar}
            alt={author.name}
            size="sm"
            hasStory={true}
            fallback={author.name}
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-foreground hover:underline cursor-pointer">
                {author.username}
              </span>
              {author.verified && (
                <CheckCircle2 className="h-3.5 w-3.5 fill-primary text-white" />
              )}
            </div>
            {author.location && (
              <p className="text-[11px] text-muted-foreground">{author.location}</p>
            )}
          </div>
        </div>
        <button
          aria-label="More options"
          className="text-muted-foreground hover:text-foreground transition-colors p-1"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Media with Double-Click Like */}
      <div
        onDoubleClick={handleDoubleTap}
        className="relative aspect-square w-full select-none overflow-hidden bg-muted cursor-pointer"
      >
        <img
          src={image}
          alt={caption}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-102"
        />

        {/* Heart Burst Animation */}
        {heartBurst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center animate-in zoom-in-50 fade-in duration-200">
            <Heart className="h-24 w-24 fill-white text-white drop-shadow-[0_10px_25px_rgba(225,48,108,0.8)]" />
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="p-4 pt-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleToggleLike}
              aria-label={isLiked ? "Unlike post" : "Like post"}
              className="group transition-transform active:scale-75 focus:outline-none"
            >
              <Heart
                className={cn(
                  "h-6 w-6 transition-all duration-200",
                  isLiked
                    ? "fill-primary text-primary scale-110"
                    : "text-foreground group-hover:text-primary"
                )}
              />
            </button>
            <button
              aria-label="Comment"
              className="text-foreground transition-transform active:scale-75 hover:text-primary focus:outline-none"
            >
              <MessageCircle className="h-6 w-6" />
            </button>
            <button
              aria-label="Share post"
              className="text-foreground transition-transform active:scale-75 hover:text-primary focus:outline-none"
            >
              <Send className="h-6 w-6" />
            </button>
          </div>

          <button
            onClick={() => setIsSaved(!isSaved)}
            aria-label={isSaved ? "Remove from bookmarks" : "Save post"}
            className="text-foreground transition-transform active:scale-75 hover:text-primary focus:outline-none"
          >
            <Bookmark
              className={cn(
                "h-6 w-6 transition-colors",
                isSaved ? "fill-foreground text-foreground" : ""
              )}
            />
          </button>
        </div>

        {/* Likes Count */}
        <p className="mt-2 text-xs font-bold text-foreground">
          {likes.toLocaleString()} likes
        </p>

        {/* Caption */}
        <p className="mt-1 text-xs text-foreground leading-relaxed">
          <span className="font-bold mr-1.5">{author.username}</span>
          <span>{caption}</span>
        </p>

        {/* Comments Count */}
        <p className="mt-1 text-[11px] font-medium text-muted-foreground cursor-pointer hover:underline">
          View all {commentsCount} comments
        </p>

        {/* Timestamp */}
        <p className="mt-1 text-[9px] uppercase tracking-wider text-muted-foreground/80 font-medium">
          {timeAgo}
        </p>
      </div>
    </article>
  )
}
