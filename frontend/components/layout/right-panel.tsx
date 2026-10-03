"use client";

import React from "react";
import Link from "next/link";
import { PlusSquare } from "lucide-react";
import { AvatarFallback } from "@/components/shared/avatar-fallback";
import { SuggestedUserItem } from "./suggested-user-item";
import { useAuthStore } from "@/store/auth.store";
import { useSuggestedUsers } from "@/hooks/use-suggested-users";

import { cn } from "@/lib/utils";

interface RightPanelProps {
  className?: string;
}

export function RightPanel({ className }: RightPanelProps = {}) {
  const currentUser = useAuthStore((state) => state.user);
  const { data: suggestedUsers, isLoading } = useSuggestedUsers();

  const displayUsers = (suggestedUsers || []).slice(0, 5);

  const safeUsername = currentUser?.username || "rizwanahmad";
  const safeFullName = currentUser?.fullName || "Instagram Creator";

  return (
    <aside
      className={cn(
        "fixed right-0 top-0 h-screen w-[320px] z-30 hidden xl:flex flex-col border-l border-border px-6 py-6 overflow-y-auto scrollbar-hide space-y-4 select-none bg-background transition-colors duration-200",
        className
      )}
    >
      {/* SECTION 1 — Current User Mini */}
      {currentUser && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <Link href={`/@${safeUsername}`} className="shrink-0">
                <AvatarFallback
                  src={currentUser?.avatar ?? null}
                  username={safeUsername}
                  size={44}
                  className="ring-2 ring-transparent"
                />
              </Link>
              <div className="flex flex-col truncate leading-tight">
                <Link
                  href={`/@${safeUsername}`}
                  className="text-sm font-semibold text-foreground hover:opacity-80 truncate"
                >
                  {safeUsername}
                </Link>
                <span className="text-xs text-muted-foreground truncate mt-0.5">
                  {safeFullName}
                </span>
              </div>
            </div>

            <Link
              href="/login"
              className="text-xs font-semibold text-[#0095F6] hover:text-blue-300 transition-colors shrink-0"
            >
              Switch
            </Link>
          </div>

          {/* Quick Create Post Action */}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-create-post"))}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white text-xs font-bold shadow-md shadow-pink-500/20 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            <PlusSquare className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Create New Post</span>
          </button>
        </div>
      )}

      {/* SECTION 2 — Suggested Users Header */}
      <div className="space-y-2.5 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Suggested for you
          </span>
          <Link
            href="/explore/people"
            className="text-xs font-semibold text-foreground hover:text-muted-foreground transition-colors"
          >
            See all
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3 pt-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                  <div className="space-y-1">
                    <div className="h-3 w-20 rounded-md bg-muted animate-pulse" />
                    <div className="h-2.5 w-28 rounded-md bg-muted animate-pulse" />
                  </div>
                </div>
                <div className="h-3 w-10 rounded-md bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        ) : displayUsers.length > 0 ? (
          <div className="space-y-0.5">
            {displayUsers.map((user) => (
              <SuggestedUserItem key={user.id} user={user} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground py-2">
            No suggestions available right now.
          </p>
        )}
      </div>

      {/* FOOTER: Tiny Links & Copyright */}
      <footer className="mt-4 pt-2 space-y-3 text-[10px] text-muted-foreground leading-normal">
        <nav className="flex flex-wrap gap-x-1 gap-y-0.5">
          <a href="#" className="hover:underline">About</a> ·
          <a href="#" className="hover:underline">Help</a> ·
          <a href="#" className="hover:underline">Press</a> ·
          <a href="#" className="hover:underline">API</a> ·
          <a href="#" className="hover:underline">Jobs</a> ·
          <a href="#" className="hover:underline">Privacy</a> ·
          <a href="#" className="hover:underline">Terms</a>
        </nav>
        <p className="text-[10px] text-muted-foreground">
          © 2024 InstaClone from Meta 😄
        </p>
      </footer>
    </aside>
  );
}
