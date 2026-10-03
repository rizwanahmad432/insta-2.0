"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { formatDistanceToNowStrict } from "date-fns";
import { ImageIcon } from "lucide-react";
import { PostItem } from "@/hooks/use-feed";
import { FeedPostHeader } from "./feed-post-header";
import { FeedPostActions } from "./feed-post-actions";
import { FeedPostCaption } from "./feed-post-caption";
import { FeedPostCommentsPreview } from "./feed-post-comments-preview";
import { CommentInput } from "./comment-input";
import { useLikePost } from "@/hooks/use-like-post";
import { useSavePost } from "@/hooks/use-save-post";

export interface FeedPostProps {
  post: PostItem;
  index?: number;
  onPostDeleted?: () => void;
}

export const FeedPost: React.FC<FeedPostProps> = ({
  post,
  index = 0,
  onPostDeleted,
}) => {
  const commentInputRef = useRef<HTMLInputElement | null>(null);
  const likeMutation = useLikePost();
  const saveMutation = useSavePost();

  const handleLikeToggle = () => {
    likeMutation.mutate(post.id);
  };

  const handleSaveToggle = () => {
    saveMutation.mutate(post.id);
  };

  const handleCommentFocus = () => {
    commentInputRef.current?.focus();
  };

  const timeAgoFormatted = post?.createdAt
    ? `${formatDistanceToNowStrict(new Date(post.createdAt)).toUpperCase()} AGO`
    : "RECENTLY";

  const likesCount = post?.likesCount ?? 0;
  const commentsCount = post?.commentsCount ?? 0;
  const username = post?.author?.username ?? "user";

  const imageUrl = post.images?.[0]?.url || (post as unknown as { imageUrl?: string }).imageUrl || null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        ease: "easeOut",
        delay: index * 0.08,
      }}
      className="w-full max-w-[470px] mx-auto bg-card rounded-2xl border border-border overflow-hidden shadow-xs dark:shadow-none mb-4"
    >
      {/* 1. Post Header */}
      <FeedPostHeader
        postId={post.id}
        author={post.author}
        location={post.location}
        createdAt={post.createdAt}
        onPostDeleted={onPostDeleted}
      />

      {/* 2. Media Image with fallback (no green boxes) */}
      {imageUrl ? (
        <div className="relative aspect-square w-full">
          <Image
            src={imageUrl}
            alt="post"
            fill
            className="object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      ) : (
        <div className="aspect-square w-full bg-muted flex items-center justify-center">
          <ImageIcon className="text-muted-foreground" size={40} />
        </div>
      )}

      {/* 3. Interactive Actions Row */}
      <FeedPostActions
        postId={post.id}
        isLiked={post.isLiked}
        likesCount={likesCount}
        commentsCount={commentsCount}
        isSaved={post.isSaved}
        onLikeToggle={handleLikeToggle}
        onSaveToggle={handleSaveToggle}
        onCommentClick={handleCommentFocus}
      />

      {/* 4. Likes Count Line */}
      <div className="px-3 pb-1">
        <p className="text-sm font-semibold text-foreground">
          {likesCount.toLocaleString()}{" "}
          {likesCount === 1 ? "like" : "likes"}
        </p>
      </div>

      {/* 5. Caption with Hashtags & Mentions */}
      <FeedPostCaption
        username={username}
        caption={post.caption}
      />

      {/* 6. Comments Preview */}
      <FeedPostCommentsPreview
        postId={post.id}
        commentsCount={commentsCount}
        comments={post.comments}
      />

      {/* 7. Timestamp */}
      <div className="px-3 pb-3">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
          {timeAgoFormatted}
        </p>
      </div>

      {/* 8. Bottom Comment Input */}
      <CommentInput
        postId={post.id}
        inputRef={commentInputRef}
      />
    </motion.article>
  );
};
