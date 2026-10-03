"use client";

import React from "react";
import Link from "next/link";
import {
  Users,
  Flag,
  FileText,
  ArrowRight,
  ShieldCheck,
  Server,
  Activity,
  AlertTriangle,
} from "lucide-react";
import { useAdminDashboard, useAdminReports } from "@/hooks/use-admin";
import { AdminStatsCards } from "@/components/admin/admin-stats-cards";
import { Button } from "@/components/ui/button";

export default function AdminOverviewPage() {
  const { data: dashboard, isLoading: statsLoading } = useAdminDashboard();
  const { data: reportsData } = useAdminReports("PENDING", 1);

  const pendingCount = dashboard?.pendingReports ?? 0;

  return (
    <div className="space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Platform Overview
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Real-time analytics, user telemetry, and content moderation queue.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-500/20">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>Backend Engine: Active</span>
          </div>
        </div>
      </div>

      {/* 8 Stats Metrics Cards */}
      <AdminStatsCards data={dashboard} isLoading={statsLoading} />

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Users Card */}
        <Link
          href="/admin/users"
          className="p-5 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all hover:shadow-md flex flex-col justify-between group"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-foreground">
              User Management
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Search accounts, assign blue badges, change roles, and ban abusive actors.
            </p>
          </div>

          <div className="pt-4 flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:translate-x-1 transition-transform">
            <span>Manage Users</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        {/* Reports Card */}
        <Link
          href="/admin/reports"
          className={`p-5 rounded-2xl border bg-card transition-all hover:shadow-md flex flex-col justify-between group ${
            pendingCount > 0
              ? "border-red-500/30 hover:border-red-500/60"
              : "border-border hover:border-primary/50"
          }`}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
                <Flag className="w-5 h-5" />
              </div>
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold border border-red-500/20 animate-pulse">
                  {pendingCount} Pending
                </span>
              )}
            </div>

            <h3 className="font-bold text-base text-foreground">
              Reports & Moderation
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Review flagged posts, reels, comments, and users. Archive or dismiss infractions.
            </p>
          </div>

          <div className="pt-4 flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:translate-x-1 transition-transform">
            <span>Review Reports</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        {/* Content Card */}
        <Link
          href="/admin/content"
          className="p-5 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all hover:shadow-md flex flex-col justify-between group"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-foreground">
              Content Audit
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Inspect recent uploads across the network, check engagement, and delete spam.
            </p>
          </div>

          <div className="pt-4 flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:translate-x-1 transition-transform">
            <span>Inspect Content</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      </div>

      {/* System Status / Architecture Details */}
      <div className="p-5 rounded-2xl border border-border bg-card/60 space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
          Platform Architecture & Security
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-muted/40 flex items-center gap-3">
            <Server className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="font-semibold text-foreground">NestJS Engine</p>
              <p className="text-muted-foreground text-[11px]">Port 3000 • Prisma 7 ORM</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-muted/40 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <p className="font-semibold text-foreground">JWT Double Hashing</p>
              <p className="text-muted-foreground text-[11px]">SHA-256 + Bcrypt Tokens</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-muted/40 flex items-center gap-3">
            <Activity className="w-5 h-5 text-pink-500 shrink-0" />
            <div>
              <p className="font-semibold text-foreground">Socket.IO WebSockets</p>
              <p className="text-muted-foreground text-[11px]">Namespace: /messages</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
