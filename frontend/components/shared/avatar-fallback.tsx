"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const GRADIENTS = [
  "from-pink-500 to-purple-600",
  "from-orange-400 to-pink-500",
  "from-blue-500 to-purple-600",
  "from-green-400 to-blue-500",
  "from-yellow-400 to-orange-500",
];

function getGradientForUsername(username?: string | null): string {
  if (!username) return GRADIENTS[0];
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = (hash << 5) - hash + username.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % GRADIENTS.length;
  return GRADIENTS[index];
}

export interface AvatarFallbackProps {
  src?: string | null;
  username?: string | null;
  size?: number;
  className?: string;
  alt?: string;
}

export function AvatarFallback({
  src,
  username = "User",
  size = 32,
  className,
  alt,
}: AvatarFallbackProps) {
  const [error, setError] = useState(false);
  const safeUsername = username || "User";
  const initial = safeUsername.charAt(0).toUpperCase() || "?";
  const gradientClass = getGradientForUsername(safeUsername);

  const isInvalid =
    !src ||
    typeof src !== "string" ||
    src.toLowerCase().includes(".pdf") ||
    src.toLowerCase().includes(".txt") ||
    src.toLowerCase().includes(".doc") ||
    src.trim() === "";

  if (isInvalid || error) {
    return (
      <div
        style={{ width: size, height: size }}
        className={cn(
          "rounded-full bg-gradient-to-tr flex items-center justify-center font-bold text-white shrink-0 select-none shadow-xs",
          gradientClass,
          className
        )}
      >
        <span
          style={{ fontSize: Math.max(10, Math.floor(size * 0.42)) }}
          className="leading-none drop-shadow-xs"
        >
          {initial}
        </span>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        "relative rounded-full overflow-hidden shrink-0 select-none bg-muted",
        className
      )}
    >
      <Image
        src={src}
        alt={alt || safeUsername}
        fill
        sizes={`${size}px`}
        className="object-cover transition-opacity duration-200"
        onError={() => setError(true)}
      />
    </div>
  );
}
