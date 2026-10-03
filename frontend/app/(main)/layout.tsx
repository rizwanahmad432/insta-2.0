"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { RightPanel } from "@/components/layout/right-panel";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (typeof document !== "undefined" && accessToken) {
      document.cookie = `accessToken=${accessToken}; path=/; max-age=604800; SameSite=Lax`;
    }
  }, [accessToken]);

  const isMessages = pathname.startsWith("/messages");
  const isFeedPage = pathname === "/";

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* SIDEBAR — fixed, no gap */}
      <Sidebar />

      {/* CENTER — starts right after sidebar */}
      <main
        className={cn(
          "lg:ml-[240px] flex-1 h-screen overflow-y-auto scrollbar-hide bg-background",
          !isMessages && "xl:mr-[320px]"
        )}
      >
        {children}
      </main>

      {/* RIGHT PANEL — fixed right */}
      {isFeedPage && (
        <RightPanel className={cn(isMessages && "!hidden")} />
      )}

      {/* Mobile Bottom Navigation Bar (hidden on md+) */}
      <MobileNav />
    </div>
  );
}
