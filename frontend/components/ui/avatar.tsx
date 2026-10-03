"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null
  alt?: string
  fallback?: string
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
  hasStory?: boolean
  storySeen?: boolean
}

const sizeClasses = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
  "2xl": "h-20 w-20 text-xl",
}

const storyPadding = {
  xs: "p-[1.5px]",
  sm: "p-[2px]",
  md: "p-[2px]",
  lg: "p-[2.5px]",
  xl: "p-[3px]",
  "2xl": "p-[3.5px]",
}

export function Avatar({
  src,
  alt = "",
  fallback = "U",
  size = "md",
  hasStory = false,
  storySeen = false,
  className,
  ...props
}: AvatarProps) {
  const [imageError, setImageError] = React.useState(false)

  const innerAvatar = (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-semibold text-muted-foreground",
        sizeClasses[size],
        hasStory && "border-2 border-background",
        className
      )}
      {...props}
    >
      {src && !imageError ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="select-none uppercase">{fallback.slice(0, 2)}</span>
      )}
    </div>
  )

  if (hasStory) {
    return (
      <div
        className={cn(
          "inline-flex items-center justify-center rounded-full transition-transform hover:scale-105",
          storyPadding[size],
          storySeen
            ? "bg-border"
            : "bg-brand-gradient shadow-sm shadow-primary/20"
        )}
      >
        {innerAvatar}
      </div>
    )
  }

  return innerAvatar
}
