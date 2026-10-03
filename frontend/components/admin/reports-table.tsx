"use client";

import React, { useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import {
  ShieldAlert,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { useAdminReports, useReviewReport, AdminReportData } from "@/hooks/use-admin";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";

const STATUS_FILTERS = ["ALL", "PENDING", "ACTION_TAKEN", "DISMISSED"];

export const ReportsTable: React.FC = () => {
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminReports(selectedStatus, page);
  const { mutateAsync: reviewReport, isPending: isReviewing } = useReviewReport();

  const reports = data?.data || [];
  const totalPages = Math.ceil((data?.total || 0) / 15) || 1;

  const handleTakeAction = async (report: AdminReportData) => {
    try {
      await reviewReport({ reportId: report.id, takeAction: true });
      toast.success(`Action taken on ${report.targetType.toLowerCase()} report.`);
    } catch {
      toast.error("Failed to take action on report");
    }
  };

  const handleDismiss = async (report: AdminReportData) => {
    try {
      await reviewReport({
        reportId: report.id,
        status: "DISMISSED",
        takeAction: false,
      });
      toast.info("Report dismissed.");
    } catch {
      toast.error("Failed to dismiss report");
    }
  };

  return (
    <div className="space-y-4 select-none">
      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-xl border border-border">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => {
                setSelectedStatus(s);
                setPage(1);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedStatus === s
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="text-xs font-semibold text-muted-foreground">
          Total Reports: {data?.total ?? 0}
        </div>
      </div>

      {/* Reports Table Container */}
      <div className="w-full rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-muted/50 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Reporter</th>
                <th className="py-3 px-4">Target Type</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Moderation</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      <span className="text-xs">Loading moderation queue...</span>
                    </div>
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground">
                    No reports in this category.
                  </td>
                </tr>
              ) : (
                reports.map((report) => {
                  let timeAgo = "";
                  try {
                    timeAgo = formatDistanceToNowStrict(new Date(report.createdAt));
                  } catch {}

                  return (
                    <tr key={report.id} className="hover:bg-muted/30 transition-colors">
                      {/* Reporter */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            src={report.reporter?.avatar}
                            username={report.reporter?.username || "user"}
                            size="xs"
                            className="w-7 h-7"
                          />
                          <div className="flex flex-col">
                            <span className="font-semibold text-xs text-foreground">
                              {report.reporter?.username || "User"}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {timeAgo}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Target Type */}
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted border border-border text-foreground uppercase tracking-wider">
                          {report.targetType}
                        </span>
                      </td>

                      {/* Reason */}
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/10 text-red-500 border border-red-500/20">
                          {report.reason.replace("_", " ")}
                        </span>
                      </td>

                      {/* Details */}
                      <td className="py-3 px-4 max-w-[220px]">
                        <p className="text-xs text-muted-foreground truncate">
                          {report.description || "No additional description"}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            report.status === "PENDING"
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                              : report.status === "ACTION_TAKEN"
                              ? "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {report.status === "PENDING" && <AlertTriangle className="w-3 h-3" />}
                          {report.status === "ACTION_TAKEN" && <CheckCircle className="w-3 h-3" />}
                          {report.status.replace("_", " ")}
                        </span>
                      </td>

                      {/* Moderation Actions */}
                      <td className="py-3 px-4 text-right">
                        {report.status === "PENDING" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              onClick={() => handleTakeAction(report)}
                              disabled={isReviewing}
                              className="h-7 px-2.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white cursor-pointer shadow-xs"
                            >
                              Action
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDismiss(report)}
                              disabled={isReviewing}
                              className="h-7 px-2.5 rounded-lg text-xs font-semibold border-border hover:bg-muted cursor-pointer"
                            >
                              Dismiss
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            Reviewed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/20 text-xs">
          <span className="text-muted-foreground">
            Page {page} of {totalPages}
          </span>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              <span>Prev</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
