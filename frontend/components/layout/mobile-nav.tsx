"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Play, Plus, Search } from "lucide-react";

import { UserAvatar } from "@/components/shared/user-avatar";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);

  const isProfileActive =
    user?.username && pathname.startsWith(`/@${user.username}`) ||
    pathname.startsWith("/profile");

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex md:hidden h-14 items-center justify-around border-t border-border bg-background/85 backdrop-blur-xl px-2">
      {/* 1. Home */}
      <Link
        href="/"
        className={cn(
          "flex items-center justify-center p-2 text-muted-foreground transition-transform active:scale-90",
          pathname === "/" && "text-foreground"
        )}
      >
        <Home className={cn("h-6 w-6", pathname === "/" && "stroke-[2.5]")} />
      </Link>

      {/* 2. Search */}
      <Link
        href="/search"
        className={cn(
          "flex items-center justify-center p-2 text-muted-foreground transition-transform active:scale-90",
          pathname === "/search" && "text-foreground"
        )}
      >
        <Search className={cn("h-6 w-6", pathname === "/search" && "stroke-[2.5]")} />
      </Link>

      {/* 3. Create (Gradient Circle Button - Center) */}
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("open-create-post"))}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] text-white shadow-md shadow-pink-500/25 transition-transform active:scale-90 cursor-pointer"
        aria-label="Create new post"
      >
        <Plus className="h-5 w-5 stroke-[2.5]" />
      </button>

      {/* 4. Reels */}
      <Link
        href="/reels"
        className={cn(
          "flex items-center justify-center p-2 text-muted-foreground transition-transform active:scale-90",
          pathname === "/reels" && "text-foreground"
        )}
      >
        <Play className={cn("h-6 w-6", pathname === "/reels" && "stroke-[2.5]")} />
      </Link>

      {/* 5. Profile */}
      <Link
        href={user?.username ? `/@${user.username}` : "/login"}
        className="flex items-center justify-center p-1 transition-transform active:scale-90"
      >
        <UserAvatar
          src={user?.avatar}
          username={user?.username || "You"}
          size="xs"
          className={isProfileActive ? "ring-2 ring-pink-500" : ""}
        />
      </Link>
    </nav>
  );
}
