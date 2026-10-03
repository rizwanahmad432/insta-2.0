"use client";

import React from "react";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { UserAvatar } from "@/components/shared/user-avatar";
import { ConversationItemData } from "@/hooks/use-conversations";
import { cn } from "@/lib/utils";

interface ConversationItemProps {
  conversation: ConversationItemData;
  isActive?: boolean;
  onClick?: () => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive = false,
  onClick,
}) => {
  const otherUser = conversation.otherUser;

  let timeAgo = "";
  if (conversation.lastMessageAt) {
    try {
      timeAgo = formatDistanceToNowStrict(new Date(conversation.lastMessageAt), {
        addSuffix: false,
      });
      // Shorten format e.g. "2 hours" -> "2h", "3 days" -> "3d"
      timeAgo = timeAgo
        .replace(" seconds", "s")
        .replace(" second", "s")
        .replace(" minutes", "m")
        .replace(" minute", "m")
        .replace(" hours", "h")
        .replace(" hour", "h")
        .replace(" days", "d")
        .replace(" day", "d");
    } catch {}
  }

  const hasUnread = conversation.unreadCount > 0;

  return (
    <Link
      href={`/messages/${conversation.id}`}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all cursor-pointer select-none",
        isActive
          ? "bg-muted/80 text-foreground font-semibold"
          : "hover:bg-muted/40 text-foreground/90"
      )}
    >
      {/* Avatar with Online Indicator */}
      <div className="relative shrink-0">
        <UserAvatar
          src={otherUser?.avatar}
          username={otherUser?.username || "user"}
          size="lg"
          className="w-13 h-13"
        />
        {/* Active Online Indicator (Design only) */}
        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-background" />
      </div>

      {/* Message Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          <span
            className={cn(
              "text-sm truncate",
              hasUnread ? "font-bold text-foreground" : "font-medium"
            )}
          >
            {otherUser?.username || "User"}
          </span>

          {timeAgo && (
            <span className="text-[11px] text-muted-foreground shrink-0">
              {timeAgo}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              "text-xs truncate max-w-[200px]",
              hasUnread
                ? "font-semibold text-foreground"
                : "text-muted-foreground"
            )}
          >
            {conversation.lastMessage || "No messages yet"}
          </p>

          {hasUnread && (
            <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#0095F6] text-[10px] font-bold text-white shrink-0 animate-pulse">
              {conversation.unreadCount}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
