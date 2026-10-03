"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SearchUser } from "@/hooks/use-search";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";

interface UserSearchCardProps {
  user: SearchUser;
  className?: string;
}

export const UserSearchCard: React.FC<UserSearchCardProps> = ({
  user,
  className,
}) => {
  const [isFollowing, setIsFollowing] = useState(!!user.isFollowing);
  const [isPending, setIsPending] = useState(false);

  const formatFollowers = (count: number) => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count.toString();
  };

  const handleFollowToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isPending) return;

    const nextState = !isFollowing;
    setIsFollowing(nextState);
    setIsPending(true);

    try {
      await api.post(`/follow/${user.id}`);
      toast.success(nextState ? `Following @${user.username}` : `Unfollowed @${user.username}`);
    } catch {
      setIsFollowing(!nextState);
      toast.error("Failed to update follow status");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Link
      href={`/profile/${user.username}`}
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-all duration-200 group cursor-pointer",
        className
      )}
    >
      {/* Avatar (44px gradient circle if no image) */}
      {user.avatar ? (
        <img
          src={user.avatar}
          alt={user.username}
          className="w-11 h-11 rounded-full object-cover shrink-0 border border-border"
        />
      ) : (
        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shrink-0 uppercase shadow-xs">
          {user.username.slice(0, 2)}
        </div>
      )}

      {/* Info: username bold + subtext muted */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-sm text-foreground truncate group-hover:underline">
            {user.username}
          </span>
          {user.isVerifiedBadge && <VerifiedBadge size="sm" />}
        </div>

        <p className="text-xs text-muted-foreground truncate leading-tight pt-0.5">
          {user.fullName || `${formatFollowers(user.followersCount || 0)} followers`}
        </p>
      </div>

      {/* Follow Button Right (text-pink-500) */}
      <button
        type="button"
        onClick={handleFollowToggle}
        disabled={isPending}
        className={cn(
          "px-4 py-1.5 text-xs font-bold rounded-xl transition-all duration-200 shrink-0 cursor-pointer",
          isFollowing
            ? "border border-input bg-muted text-foreground hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30"
            : "text-pink-500 hover:text-pink-400 bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30"
        )}
      >
        {isFollowing ? "Following" : "Follow"}
      </button>
    </Link>
  );
};
