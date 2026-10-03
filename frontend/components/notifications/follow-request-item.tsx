"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/axios";
import { NotificationItem } from "@/hooks/use-notifications";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Button } from "@/components/ui/button";

interface FollowRequestItemProps {
  notification: NotificationItem;
  onHandled?: () => void;
}

export const FollowRequestItem: React.FC<FollowRequestItemProps> = ({
  notification,
  onHandled,
}) => {
  const queryClient = useQueryClient();
  const [actionStatus, setActionStatus] = useState<"pending" | "accepted" | "rejected">("pending");

  const sender = notification.sender;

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

  const acceptMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/follow/accept/${sender.id}`);
    },
    onSuccess: () => {
      setActionStatus("accepted");
      toast.success(`Accepted ${sender.username}'s follow request`);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
      onHandled?.();
    },
    onError: () => {
      toast.error("Failed to accept request");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/follow/reject/${sender.id}`);
    },
    onSuccess: () => {
      setActionStatus("rejected");
      toast.info(`Removed ${sender.username}'s follow request`);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
      onHandled?.();
    },
    onError: () => {
      toast.error("Failed to remove request");
    },
  });

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl hover:bg-muted/40 transition-colors select-none">
      {/* Sender Avatar & Info */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Link href={`/profile/${sender.username}`} className="shrink-0">
          <UserAvatar
            src={sender.avatar}
            username={sender.username}
            size="md"
            className="w-11 h-11"
          />
        </Link>

        <div className="flex flex-col min-w-0 text-left">
          <p className="text-xs sm:text-sm text-foreground leading-snug">
            <Link
              href={`/profile/${sender.username}`}
              className="font-bold hover:underline"
            >
              {sender.username}
            </Link>{" "}
            {sender.isVerifiedBadge && (
              <VerifiedBadge size="sm" className="inline-flex -mt-0.5 mr-1" />
            )}
            <span className="text-foreground/90">
              requested to follow you.
            </span>{" "}
            <span className="text-[11px] text-muted-foreground">{timeAgo}</span>
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {actionStatus === "pending" ? (
          <>
            <Button
              size="sm"
              onClick={() => acceptMutation.mutate()}
              disabled={acceptMutation.isPending || rejectMutation.isPending}
              className="h-8 px-3.5 rounded-xl bg-[#0095F6] hover:bg-[#0081d6] text-white font-semibold text-xs cursor-pointer shadow-xs"
            >
              {acceptMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                "Confirm"
              )}
            </Button>

            <Button
              size="sm"
              variant="secondary"
              onClick={() => rejectMutation.mutate()}
              disabled={acceptMutation.isPending || rejectMutation.isPending}
              className="h-8 px-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-semibold text-xs cursor-pointer"
            >
              {rejectMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                "Delete"
              )}
            </Button>
          </>
        ) : (
          <span className="text-xs text-muted-foreground font-medium px-2 py-1">
            {actionStatus === "accepted" ? "Following" : "Removed"}
          </span>
        )}
      </div>
    </div>
  );
};
