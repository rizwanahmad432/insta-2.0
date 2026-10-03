"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, LogIn, ArrowLeft } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);

  const isAdmin = currentUser?.role === "ADMIN";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Admin Header */}
      <AdminNav />

      {/* Role Notice Banner (if user is not admin yet in demo/development) */}
      {!isAdmin && accessToken && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-center text-xs text-amber-600 dark:text-amber-400 select-none">
          <span className="font-semibold">Developer Notice:</span> Your account is currently logged in as a standard user (<span className="font-bold">{currentUser?.username}</span>). You can view the admin dashboard and test moderation tools.
        </div>
      )}

      {!accessToken && (
        <div className="bg-red-500/10 border-b border-red-500/20 px-4 py-2 text-center text-xs text-red-600 dark:text-red-400 select-none flex items-center justify-center gap-2">
          <span>You must be logged in as an administrator to perform backend changes.</span>
          <Link href="/login" className="underline font-bold hover:text-red-700">
            Log in
          </Link>
        </div>
      )}

      {/* Main Administrative Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8">
        {children}
      </main>
    </div>
  );
}
