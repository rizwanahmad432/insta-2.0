"use client";

import React from "react";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import {
  useNotifications,
  useMarkAllAsRead,
  NotificationItem,
} from "@/hooks/use-notifications";
import { NotificationRow } from "./notification-item";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";

export const NotificationsList: React.FC = () => {
  const { data, isLoading, isError, refetch } = useNotifications();
  const { mutate: markAllAsRead, isPending: isMarkingAll } = useMarkAllAsRead();

  const notifications = data?.data || [];
  const hasUnread = (data?.unreadCount || 0) > 0;

  // Group notifications into time buckets
  const now = Date.now();
  const ONE_DAY = 24 * 60 * 60 * 1000;
  const ONE_WEEK = 7 * ONE_DAY;
  const ONE_MONTH = 30 * ONE_DAY;

  const groups: {
    title: string;
    items: NotificationItem[];
  }[] = [
    {
      title: "New",
      items: [],
    },
    {
      title: "This Week",
      items: [],
    },
    {
      title: "This Month",
      items: [],
    },
    {
      title: "Earlier",
      items: [],
    },
  ];

  notifications.forEach((item) => {
    const diff = now - new Date(item.createdAt).getTime();
    if (diff < ONE_DAY) {
      groups[0].items.push(item);
    } else if (diff < ONE_WEEK) {
      groups[1].items.push(item);
    } else if (diff < ONE_MONTH) {
      groups[2].items.push(item);
    } else {
      groups[3].items.push(item);
    }
  });

  // Filter out empty groups
  const activeGroups = groups.filter((g) => g.items.length > 0);

  if (isLoading) {
    return (
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between pb-2">
          <div className="h-7 w-36 bg-muted/60 rounded-md animate-pulse" />
          <div className="h-5 w-24 bg-muted/50 rounded-md animate-pulse" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/40 animate-pulse"
            >
              <div className="w-11 h-11 rounded-full bg-muted/70 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-48 bg-muted/70 rounded" />
                <div className="h-3 w-20 bg-muted/50 rounded" />
              </div>
              <div className="w-11 h-11 rounded-lg bg-muted/60 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full py-12">
        <ErrorState
          message="Could not load your notifications. Please check your connection."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="w-full py-16">
        <EmptyState
          icon={<Bell className="w-8 h-8 stroke-[1.5]" />}
          title="No Notifications Yet"
          description="When someone likes, comments, follows you, or mentions you, you'll see it here."
        />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-border/40">
        <h1 className="font-bold text-xl sm:text-2xl text-foreground tracking-tight">
          Notifications
        </h1>

        {hasUnread && (
          <button
            onClick={() => markAllAsRead()}
            disabled={isMarkingAll}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#0095F6] hover:text-[#0077c5] transition-colors cursor-pointer disabled:opacity-50"
          >
            {isMarkingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCheck className="w-3.5 h-3.5" />
            )}
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* Grouped Notifications List */}
      <div className="space-y-6">
        {activeGroups.map((group) => (
          <div key={group.title} className="space-y-2">
            <h2 className="px-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">
              {group.title}
            </h2>

            <div className="space-y-1 bg-card border border-border/40 rounded-3xl p-1.5 shadow-xs">
              {group.items.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
