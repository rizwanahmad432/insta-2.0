"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface NotificationBadgeProps {
  count?: number;
  className?: string;
  dotOnly?: boolean;
}

export const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count = 0,
  className,
  dotOnly = false,
}) => {
  if (count <= 0) return null;

  return (
    <AnimatePresence>
      <motion.span
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        className={cn(
          "inline-flex items-center justify-center bg-red-500 text-white font-bold select-none",
          dotOnly
            ? "w-2.5 h-2.5 rounded-full ring-2 ring-background animate-pulse"
            : "min-w-[18px] h-[18px] px-1 rounded-full text-[10px] ring-2 ring-background",
          className
        )}
      >
        {!dotOnly && (count > 99 ? "99+" : count)}
      </motion.span>
    </AnimatePresence>
  );
};
