"use client";

import React from "react";
import Link from "next/link";
import { PostCommentPreview } from "@/hooks/use-feed";

export interface FeedPostCommentsPreviewProps {
  postId: string;
  commentsCount: number;
  comments?: PostCommentPreview[];
}

export const FeedPostCommentsPreview: React.FC<FeedPostCommentsPreviewProps> = ({
  postId,
  commentsCount,
  comments = [],
}) => {
  const displayComments = comments.slice(-2);

  return (
    <div className="px-3 pb-1 space-y-1">
      {/* "View all X comments" link */}
      {commentsCount > 0 && (
        <Link
          href={`/p/${postId}`}
          className="block text-sm text-muted-foreground hover:text-foreground transition-colors select-none"
        >
          {commentsCount === 1
            ? "View 1 comment"
            : `View all ${commentsCount.toLocaleString()} comments`}
        </Link>
      )}

      {/* Latest comments preview */}
      {displayComments.map((comment) => (
        <div key={comment.id} className="text-sm leading-snug">
          <Link
            href={`/@${comment.user.username}`}
            className="font-semibold text-foreground mr-1.5 hover:underline"
          >
            {comment.user.username}
          </Link>
          <span className="text-foreground">{comment.content}</span>
        </div>
      ))}
    </div>
  );
};
