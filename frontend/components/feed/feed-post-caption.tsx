"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export interface FeedPostCaptionProps {
  username: string;
  caption?: string | null;
}

export const FeedPostCaption: React.FC<FeedPostCaptionProps> = ({
  username,
  caption,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!caption) return null;

  // Format hashtags and mentions
  const renderFormattedText = (text: string) => {
    const parts = text.split(/(\s+)/);
    return parts.map((part, i) => {
      if (part.startsWith("#") && part.length > 1) {
        const tag = part.slice(1).replace(/[^\w]/g, "");
        return (
          <Link
            key={i}
            href={`/explore?tag=${tag}`}
            className="text-[#0095F6] hover:underline font-normal"
          >
            {part}
          </Link>
        );
      }
      if (part.startsWith("@") && part.length > 1) {
        const userHandle = part.slice(1).replace(/[^\w]/g, "");
        return (
          <Link
            key={i}
            href={`/@${userHandle}`}
            className="text-[#0095F6] hover:underline font-normal"
          >
            {part}
          </Link>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const isLong = caption.length > 100;

  return (
    <div className="px-3 pb-1 text-sm leading-snug">
      <Link
        href={`/@${username}`}
        className="font-semibold text-foreground inline hover:opacity-80 select-none"
      >
        {username}
      </Link>

      <span className="text-foreground inline ml-1">
        {isLong && !expanded ? (
          <>
            {renderFormattedText(caption.slice(0, 90))}...
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="text-muted-foreground text-sm hover:text-foreground ml-1 cursor-pointer focus:outline-none"
            >
              more
            </button>
          </>
        ) : (
          <motion.span
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            {renderFormattedText(caption)}
          </motion.span>
        )}
      </span>
    </div>
  );
};
