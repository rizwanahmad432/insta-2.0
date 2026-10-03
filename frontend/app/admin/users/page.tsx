"use client";

import React from "react";
import { UsersTable } from "@/components/admin/users-table";

export default function AdminUsersPage() {
  return (
    <div className="space-y-6 select-none">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          User Management
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Search user records, grant blue verification badges, switch roles, and ban offending accounts.
        </p>
      </div>

      <UsersTable />
    </div>
  );
}
