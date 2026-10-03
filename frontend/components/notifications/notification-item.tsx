"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import { Film, Image as ImageIcon } from "lucide-react";
import { NotificationItem, useMarkAsRead } from "@/hooks/use-notifications";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { FollowButton } from "@/components/profile/follow-button";
import { FollowRequestItem } from "./follow-request-item";
import { cn } from "@/lib/utils";

interface NotificationItemProps {
  notification: NotificationItem;
}

export const NotificationRow: React.FC<NotificationItemProps> = ({
  notification,
}) => {
  const router = useRouter();
  const { mutate: markAsRead } = useMarkAsRead();

  const sender = notification.sender;
  const isUnread = !notification.isRead;

  // If follow request, render specialized follow request component
  if (notification.type === "FOLLOW_REQUEST") {
    return <FollowRequestItem notification={notification} />;
  }

  let timeAgo = "";
  try {
    timeAgo = formatDistanceToNowStrict(new Date(notification.createdAt), {
      addSuffix: false,
    });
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

  const getActionText = () => {
    switch (notification.type) {
      case "LIKE_POST":
        return "liked your post.";
      case "LIKE_REEL":
        return "liked your reel.";
      case "LIKE_COMMENT":
        return "liked your comment.";
      case "COMMENT_POST":
        return "commented on your post.";
      case "COMMENT_REEL":
        return "commented on your reel.";
      case "REPLY_COMMENT":
        return "replied to your comment.";
      case "FOLLOW":
        return "started following you.";
      case "FOLLOW_ACCEPT":
        return "accepted your follow request.";
      case "MENTION_POST":
        return "mentioned you in a post.";
      default:
        return "interacted with you.";
    }
  };

  const handleClick = () => {
    if (isUnread) {
      markAsRead(notification.id);
    }

    if (notification.postId) {
      router.push(`/p/${notification.postId}`);
    } else if (notification.reelId) {
      router.push(`/reels/${notification.reelId}`);
    } else if (sender?.username) {
      router.push(`/profile/${sender.username}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "flex items-center justify-between gap-3 px-3 sm:px-4 py-3 rounded-2xl transition-colors cursor-pointer select-none",
        isUnread
          ? "bg-blue-50/60 dark:bg-blue-950/20 hover:bg-blue-100/50 dark:hover:bg-blue-950/30"
          : "hover:bg-muted/40"
      )}
    >
      {/* Left: Unread Dot + Avatar + Text */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Blue Unread Dot */}
        <div className="w-2 flex items-center justify-center shrink-0">
          {isUnread && (
            <span className="w-2 h-2 rounded-full bg-[#0095F6] animate-pulse" />
          )}
        </div>

        {/* Sender Avatar */}
        <Link
          href={`/profile/${sender.username}`}
          onClick={(e) => e.stopPropagation()}
          className="shrink-0"
        >
          <UserAvatar
            src={sender.avatar}
            username={sender.username}
            size="md"
            className="w-11 h-11"
          />
        </Link>

        {/* Notification Text */}
        <div className="flex flex-col min-w-0 text-left">
          <p className="text-xs sm:text-sm text-foreground leading-snug">
            <Link
              href={`/profile/${sender.username}`}
              onClick={(e) => e.stopPropagation()}
              className="font-bold hover:underline"
            >
              {sender.username}
            </Link>{" "}
            {sender.isVerifiedBadge && (
              <VerifiedBadge size="sm" className="inline-flex -mt-0.5 mr-1" />
            )}
            <span className="text-foreground/90">{getActionText()}</span>{" "}
            <span className="text-[11px] text-muted-foreground ml-1">
              {timeAgo}
            </span>
          </p>
        </div>
      </div>

      {/* Right: Media Thumbnail OR Follow Back button */}
      <div className="shrink-0 flex items-center gap-2 pl-2">
        {notification.postId && (
          <div className="w-11 h-11 rounded-lg bg-muted/80 border border-border flex items-center justify-center text-muted-foreground overflow-hidden hover:opacity-80 transition-opacity">
            <ImageIcon className="w-5 h-5 opacity-70" />
          </div>
        )}

        {notification.reelId && (
          <div className="w-9 h-13 rounded-lg bg-muted/80 border border-border flex items-center justify-center text-muted-foreground overflow-hidden hover:opacity-80 transition-opacity">
            <Film className="w-4 h-4 opacity-70" />
          </div>
        )}

        {notification.type === "FOLLOW" && (
          <div onClick={(e) => e.stopPropagation()}>
            <FollowButton
              userId={sender.id}
              username={sender.username}
              className="h-8 px-3.5 text-xs rounded-xl"
            />
          </div>
        )}
      </div>
    </div>
  );
};
