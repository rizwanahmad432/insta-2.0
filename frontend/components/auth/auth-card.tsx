"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AuthCardProps {
  children: React.ReactNode;
  className?: string;
  isShaking?: boolean;
}

export const AuthCard: React.FC<AuthCardProps> = ({
  children,
  className,
  isShaking = false,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={
        isShaking
          ? { x: [-10, 10, -10, 10, 0], opacity: 1, y: 0, scale: 1 }
          : { opacity: 1, y: 0, scale: 1 }
      }
      transition={{
        x: { duration: 0.4, ease: "easeInOut" },
        opacity: { duration: 0.5, ease: "easeOut" },
        y: { duration: 0.5, ease: "easeOut" },
        scale: { duration: 0.5, ease: "easeOut" },
      }}
      className={cn(
        "relative w-full max-w-[390px] max-h-[calc(100vh-32px)] overflow-y-auto scrollbar-hide rounded-3xl p-6 transition-colors duration-200",
        "bg-card border border-border text-foreground shadow-2xl",
        className
      )}
    >
      {/* Top Border Gradient */}
      <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888]" />

      {children}
    </motion.div>
  );
};
