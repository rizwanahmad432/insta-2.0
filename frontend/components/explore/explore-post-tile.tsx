"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Layers, ImageIcon } from "lucide-react";
import { ExplorePost } from "@/hooks/use-explore";
import { cn } from "@/lib/utils";

export interface ExplorePostTileProps {
  post: ExplorePost;
  size?: "sm" | "tall" | "wide";
  onClick?: () => void;
  priority?: boolean;
}

export const ExplorePostTile: React.FC<ExplorePostTileProps> = ({
  post,
  size = "sm",
  onClick,
  priority = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const rawUrl =
    post.images?.[0]?.url ||
    (post as unknown as { imageUrl?: string }).imageUrl ||
    null;

  const imageUrl = hasError ? null : rawUrl;
  const hasMultipleImages = (post.images?.length || 0) > 1;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      onClick={onClick}
      className={cn(
        "group relative w-full h-full overflow-hidden cursor-pointer select-none bg-muted",
        size === "tall" && "row-span-2",
        size === "wide" && "col-span-2"
      )}
    >
      {/* Post Thumbnail Image */}
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={post.caption || "Instagram post"}
          fill
          onError={() => setHasError(true)}
          sizes={
            size === "wide"
              ? "(max-width: 768px) 100vw, 66vw"
              : size === "tall"
              ? "(max-width: 768px) 50vw, 33vw"
              : "(max-width: 768px) 33vw, 300px"
          }
          priority={priority}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="w-full h-full bg-muted flex items-center justify-center">
          <ImageIcon size={32} className="text-muted-foreground" />
        </div>
      )}

      {/* Multiple Images Indicator (top-right) */}
      {hasMultipleImages && (
        <div className="absolute top-2.5 right-2.5 z-10 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] pointer-events-none">
          <Layers className="w-4 h-4 fill-white/80" />
        </div>
      )}

      {/* Hover Overlay with Likes and Comments Count */}
      <div className="absolute inset-0 z-20 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-6 text-white font-bold text-sm">
        <div className="flex items-center gap-1.5">
          <Heart className="w-5 h-5 fill-white" />
          <span>{(post.likesCount || 0).toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MessageCircle className="w-5 h-5 fill-white" />
          <span>{(post.commentsCount || 0).toLocaleString()}</span>
        </div>
      </div>
    </motion.div>
  );
};
