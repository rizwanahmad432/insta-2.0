"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface ProfileStatsProps {
  postsCount: number;
  followersCount: number;
  followingCount: number;
  onFollowersClick?: () => void;
  onFollowingClick?: () => void;
  className?: string;
  isMobileLayout?: boolean;
}

// Custom animated count hook
function useCountUp(target: number, duration: number = 800) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (target <= 0) {
      setCount(0);
      return;
    }

    const startTime = performance.now();
    let animationFrame: number;

    const updateCount = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(updateCount);
      } else {
        setCount(target);
      }
    };

    animationFrame = requestAnimationFrame(updateCount);
    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return count;
}

export const ProfileStats: React.FC<ProfileStatsProps> = ({
  postsCount,
  followersCount,
  followingCount,
  onFollowersClick,
  onFollowingClick,
  className,
  isMobileLayout = false,
}) => {
  const animatedPosts = useCountUp(postsCount);
  const animatedFollowers = useCountUp(followersCount);
  const animatedFollowing = useCountUp(followingCount);

  if (isMobileLayout) {
    return (
      <div className={cn("grid grid-cols-3 text-center py-2.5 border-y border-border", className)}>
        <div className="flex flex-col">
          <span className="font-bold text-sm text-foreground">
            {animatedPosts.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground">posts</span>
        </div>

        <button
          type="button"
          onClick={onFollowersClick}
          className="flex flex-col cursor-pointer transition-opacity active:opacity-70"
        >
          <span className="font-bold text-sm text-foreground">
            {animatedFollowers.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground">followers</span>
        </button>

        <button
          type="button"
          onClick={onFollowingClick}
          className="flex flex-col cursor-pointer transition-opacity active:opacity-70"
        >
          <span className="font-bold text-sm text-foreground">
            {animatedFollowing.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground">following</span>
        </button>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-8 text-sm", className)}>
      <div>
        <span className="font-bold text-foreground mr-1.5">
          {animatedPosts.toLocaleString()}
        </span>
        <span className="text-muted-foreground">posts</span>
      </div>

      <button
        type="button"
        onClick={onFollowersClick}
        className="group cursor-pointer transition-colors text-left"
      >
        <span className="font-bold text-foreground mr-1.5 group-hover:underline">
          {animatedFollowers.toLocaleString()}
        </span>
        <span className="text-muted-foreground">followers</span>
      </button>

      <button
        type="button"
        onClick={onFollowingClick}
        className="group cursor-pointer transition-colors text-left"
      >
        <span className="font-bold text-foreground mr-1.5 group-hover:underline">
          {animatedFollowing.toLocaleString()}
        </span>
        <span className="text-muted-foreground">following</span>
      </button>
    </div>
  );
};
