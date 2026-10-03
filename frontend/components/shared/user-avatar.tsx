"use client";

import React from "react";
import { AvatarFallback } from "./avatar-fallback";
import { cn } from "@/lib/utils";

export interface UserAvatarProps {
  src?: string | null;
  username: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  hasStory?: boolean;
  hasUnviewedStory?: boolean;
  onClick?: () => void;
  className?: string;
}

const sizeConfig: Record<
  "xs" | "sm" | "md" | "lg" | "xl",
  { dimension: number; ringPadding: string }
> = {
  xs: { dimension: 24, ringPadding: "p-[1.5px]" },
  sm: { dimension: 32, ringPadding: "p-[2px]" },
  md: { dimension: 40, ringPadding: "p-[2px]" },
  lg: { dimension: 56, ringPadding: "p-[2.5px]" },
  xl: { dimension: 96, ringPadding: "p-[3px]" },
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  username,
  size = "md",
  hasStory = false,
  hasUnviewedStory = false,
  onClick,
  className,
}) => {
  const { dimension, ringPadding } = sizeConfig[size];

  const avatarContent = (
    <AvatarFallback
      src={src}
      username={username}
      size={dimension}
      className={cn(
        hasStory && "border-2 border-white dark:border-black",
        className
      )}
    />
  );

  if (!hasStory) {
    if (onClick) {
      return (
        <button
          type="button"
          onClick={onClick}
          className="focus:outline-none cursor-pointer rounded-full transition-transform active:scale-95 shrink-0"
        >
          {avatarContent}
        </button>
      );
    }
    return avatarContent;
  }

  // With story ring
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-full inline-flex items-center justify-center shrink-0 transition-transform duration-200",
        ringPadding,
        hasUnviewedStory
          ? "bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] shadow-xs"
          : "bg-border",
        onClick && "cursor-pointer hover:scale-105 active:scale-95"
      )}
    >
      {avatarContent}
    </div>
  );
};
