"use client";

import React from "react";
import Link from "next/link";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { useFollowUser } from "@/hooks/use-follow-user";
import { SuggestedUser } from "@/hooks/use-suggested-users";
import { cn } from "@/lib/utils";

interface SuggestedUserItemProps {
  user: SuggestedUser;
}

export const SuggestedUserItem: React.FC<SuggestedUserItemProps> = ({ user }) => {
  const followMutation = useFollowUser();
  const isFollowing = !!user.isFollowing;

  const handleToggleFollow = () => {
    followMutation.mutate(user.id);
  };

  const safeUsername = user?.username ?? "user";
  const subtext = user?.fullName || (user?.isFollowing ? "Follows you" : "Suggested for you");

  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <div className="flex items-center gap-3 overflow-hidden">
        <Link href={`/@${safeUsername}`} className="shrink-0">
          <UserAvatar
            src={user?.avatar ?? null}
            username={safeUsername}
            size="sm"
          />
        </Link>
        <div className="flex flex-col truncate leading-tight">
          <Link
            href={`/@${safeUsername}`}
            className="flex items-center gap-1 text-sm font-semibold text-foreground hover:opacity-80 truncate"
          >
            <span className="truncate">{safeUsername}</span>
            {user?.isVerifiedBadge && <VerifiedBadge size="sm" />}
          </Link>
          <span className="text-xs text-muted-foreground truncate mt-0.5">
            {subtext}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleToggleFollow}
        disabled={followMutation.isPending}
        className={cn(
          "text-xs font-bold transition-colors cursor-pointer shrink-0 ml-2 focus:outline-none border-none bg-transparent p-0",
          isFollowing
            ? "text-muted-foreground hover:text-red-500"
            : "text-[#0095F6] hover:text-blue-300"
        )}
      >
        {isFollowing ? "Following" : "Follow"}
      </button>
    </div>
  );
};
