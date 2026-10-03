"use client";

import React from "react";
import { ContentTable } from "@/components/admin/content-table";

export default function AdminContentPage() {
  return (
    <div className="space-y-6 select-none">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Platform Content Audit
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Browse published posts across Instagram 2.0, inspect engagement numbers, and remove violating media.
        </p>
      </div>

      <ContentTable />
    </div>
  );
}
