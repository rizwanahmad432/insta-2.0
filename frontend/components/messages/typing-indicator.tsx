"use client";

import React from "react";
import { motion } from "framer-motion";

interface TypingIndicatorProps {
  username?: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  username = "User",
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="flex items-center gap-2 px-4 py-2 text-xs text-muted-foreground"
    >
      <div className="flex items-center gap-1 bg-muted px-3 py-1.5 rounded-full">
        <motion.span
          className="w-1.5 h-1.5 bg-muted-foreground rounded-full inline-block"
          animate={{ y: [0, -3, 0] }}
          transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut", delay: 0 }}
        />
        <motion.span
          className="w-1.5 h-1.5 bg-muted-foreground rounded-full inline-block"
          animate={{ y: [0, -3, 0] }}
          transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut", delay: 0.2 }}
        />
        <motion.span
          className="w-1.5 h-1.5 bg-muted-foreground rounded-full inline-block"
          animate={{ y: [0, -3, 0] }}
          transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut", delay: 0.4 }}
        />
      </div>
      <span className="text-[11px] font-medium">{username} is typing...</span>
    </motion.div>
  );
};
