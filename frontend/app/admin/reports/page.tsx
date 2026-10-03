"use client";

import React from "react";
import { ReportsTable } from "@/components/admin/reports-table";

export default function AdminReportsPage() {
  return (
    <div className="space-y-6 select-none">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Reports & Moderation Queue
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Review community reports for spam, nudity, harassment, and violence. Archive content or dismiss claims.
        </p>
      </div>

      <ReportsTable />
    </div>
  );
}
