"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { StoriesBar } from "@/components/stories/stories-bar";
import { FeedList } from "@/components/feed/feed-list";
import { useAuthStore } from "@/store/auth.store";

export default function HomePage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Client-side guard in addition to middleware
  useEffect(() => {
    try {
      const raw = localStorage.getItem("instaclone-auth-storage");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.state?.accessToken) {
          return;
        }
      }
    } catch {}

    if (!isAuthenticated) {
      document.cookie = "accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  return (
    <div className="flex flex-col min-h-full w-full">
      <StoriesBar />
      <FeedList />
    </div>
  );
}
