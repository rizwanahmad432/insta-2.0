"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PostImageProps {
  src?: string | null;
  alt: string;
  aspectRatio?: "square" | "portrait" | "landscape";
  priority?: boolean;
  className?: string;
}

export function PostImage({
  src,
  alt,
  aspectRatio = "square",
  priority = false,
  className,
}: PostImageProps) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const aspectClass = {
    square: "aspect-square",
    portrait: "aspect-[4/5]",
    landscape: "aspect-[16/9]",
  }[aspectRatio];

  if (!src || error) {
    return (
      <div
        className={cn(
          aspectClass,
          "w-full",
          "bg-card border-y border-border",
          "flex flex-col items-center justify-center select-none text-muted-foreground",
          className
        )}
      >
        <div className="flex flex-col items-center gap-2 p-4 text-center">
          <ImageIcon className="text-muted-foreground stroke-[1.5]" size={44} />
          <span className="text-[11px] text-muted-foreground font-medium tracking-wide">
            Photo unavailable
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        aspectClass,
        "w-full relative overflow-hidden bg-muted",
        className
      )}
    >
      {loading && (
        <div className="absolute inset-0 bg-muted animate-pulse z-10" />
      )}
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        className={cn(
          "object-cover transition-opacity duration-300",
          loading ? "opacity-0" : "opacity-100"
        )}
        onLoad={() => setLoading(false)}
        onError={() => {
          setError(true);
          setLoading(false);
        }}
        sizes="(max-width: 768px) 100vw, 470px"
      />
    </div>
  );
}
