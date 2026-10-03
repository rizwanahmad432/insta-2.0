"use client";

import React from "react";
import {
  Users,
  UserPlus,
  Image as ImageIcon,
  Film,
  Clock,
  Flag,
  AlertTriangle,
  Ban,
} from "lucide-react";
import { AdminDashboardData } from "@/hooks/use-admin";

interface AdminStatsCardsProps {
  data?: AdminDashboardData;
  isLoading?: boolean;
}

export const AdminStatsCards: React.FC<AdminStatsCardsProps> = ({
  data,
  isLoading = false,
}) => {
  const statsConfig = [
    {
      label: "Total Users",
      value: data?.totalUsers ?? 0,
      icon: Users,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "New Users Today",
      value: data?.newUsersToday ?? 0,
      icon: UserPlus,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Total Posts",
      value: data?.totalPosts ?? 0,
      icon: ImageIcon,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      label: "Total Reels",
      value: data?.totalReels ?? 0,
      icon: Film,
      color: "text-pink-500",
      bg: "bg-pink-500/10",
    },
    {
      label: "Active Stories",
      value: data?.totalStories ?? 0,
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Total Reports",
      value: data?.totalReports ?? 0,
      icon: Flag,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10",
    },
    {
      label: "Pending Reports",
      value: data?.pendingReports ?? 0,
      icon: AlertTriangle,
      color: "text-red-500",
      bg: "bg-red-500/10",
      highlight: (data?.pendingReports ?? 0) > 0,
    },
    {
      label: "Banned Users",
      value: data?.bannedUsers ?? 0,
      icon: Ban,
      color: "text-rose-500",
      bg: "bg-rose-500/10",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div
            key={i}
            className="p-4 rounded-2xl bg-card border border-border/50 animate-pulse space-y-3"
          >
            <div className="w-8 h-8 rounded-xl bg-muted" />
            <div className="space-y-1.5">
              <div className="h-6 w-14 bg-muted rounded" />
              <div className="h-3 w-20 bg-muted/70 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 select-none">
      {statsConfig.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className={`p-4 rounded-2xl bg-card border transition-all hover:shadow-md ${
              item.highlight
                ? "border-red-500/40 bg-red-500/[0.02]"
                : "border-border/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                {item.label}
              </span>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.bg} ${item.color}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-2">
              <span className="text-xl sm:text-2xl font-bold text-foreground">
                {item.value.toLocaleString()}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
