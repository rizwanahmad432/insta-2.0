import React from "react";
import { cn } from "@/lib/utils";

interface VerifiedBadgeProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  size = "md",
  className,
}) => {
  const sizeMap = {
    sm: "w-3 h-3 text-[8px]",
    md: "w-3.5 h-3.5 text-[9px]",
    lg: "w-4 h-4 text-[10px]",
  };

  return (
    <span
      title="Verified account"
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[#0095F6] text-white font-bold shrink-0 shadow-xs select-none",
        sizeMap[size],
        className
      )}
    >
      ✓
    </span>
  );
};
