"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Compass,
  Heart,
  Home,
  LogOut,
  MessageCircle,
  Play,
  PlusSquare,
  Search,
} from "lucide-react";

import { SidebarNavItem } from "./sidebar-nav-item";
import { UserAvatar } from "@/components/shared/user-avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { CreatePostModal } from "@/components/post/create-post-modal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuthStore } from "@/store/auth.store";
import api from "@/lib/axios";
import { Separator } from "@/components/ui/separator";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, clearAuth } = useAuthStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.error("Logout API error:", e);
    } finally {
      clearAuth();
      queryClient.clear();
      router.push("/login");
      router.refresh();
    }
  };

  // Fetch unread notifications count
  const { data: notifData } = useQuery<{ count: number }>({
    queryKey: ["notifications-unread-count"],
    queryFn: async () => {
      const res = await api.get("/notifications/unread-count");
      return res.data;
    },
    staleTime: 30000,
    refetchInterval: 60000,
  });

  const unreadNotifCount = notifData?.count || 0;

  const navItems = [
    {
      icon: Home,
      label: "Home",
      href: "/",
      isActive: pathname === "/",
    },
    {
      icon: Search,
      label: "Search",
      href: "/search",
      isActive: pathname === "/search",
    },
    {
      icon: Compass,
      label: "Explore",
      href: "/explore",
      isActive: pathname === "/explore",
    },
    {
      icon: Play,
      label: "Reels",
      href: "/reels",
      isActive: pathname === "/reels",
    },
    {
      icon: MessageCircle,
      label: "Messages",
      href: "/messages",
      isActive: pathname.startsWith("/messages"),
    },
    {
      icon: Heart,
      label: "Notifications",
      href: "/notifications",
      badge: unreadNotifCount,
      isActive: pathname === "/notifications",
    },
    {
      icon: PlusSquare,
      label: "Create",
      href: "#",
      onClick: () => setCreateOpen(true),
    },
  ];

  const isProfileActive =
    user?.username && pathname.startsWith(`/@${user.username}`) ||
    pathname.startsWith("/profile");

  return (
    <>
      <aside className="fixed top-0 left-0 bottom-0 z-30 hidden md:flex flex-col justify-between w-[72px] lg:w-[240px] border-r border-border bg-background pt-2 pb-3 select-none overflow-y-auto scrollbar-hide transition-colors duration-200">
        
        {/* TOP: Brand Logo & Navigation */}
        <div className="shrink-0">
          <div className="px-3 lg:px-5 pt-2 pb-2 mb-1">
            {/* Full logo for lg screen */}
            <Link
              href="/"
              className="hidden lg:flex items-center gap-3 group focus:outline-none"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-pink-500 via-red-500 to-orange-400 p-1.5 text-white shadow-md shadow-pink-500/20 transition-transform group-hover:scale-105">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-full w-full stroke-white"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" strokeWidth="2.5" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-pink-500 via-red-500 to-orange-400 bg-clip-text text-transparent">
                InstaClone
              </span>
            </Link>

            {/* Icon only for md screen */}
            <Link
              href="/"
              className="flex lg:hidden items-center justify-center focus:outline-none"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-pink-500 via-red-500 to-orange-400 p-2 text-white shadow-md shadow-pink-500/20">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-full w-full stroke-white"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" strokeWidth="2.5" />
                </svg>
              </div>
            </Link>
          </div>

          {/* Nav Items */}
          <nav className="flex flex-col">
            {navItems.map((item) => (
              <SidebarNavItem
                key={item.label}
                icon={item.icon}
                label={item.label}
                href={item.href}
                badge={item.badge}
                isActive={item.isActive}
                onClick={item.onClick}
              />
            ))}
          </nav>
        </div>

        {/* BOTTOM: Profile, Divider, Theme Toggle, Logout */}
        <div className="space-y-0.5 px-0 lg:px-2 pt-2 pb-1 shrink-0">
          {/* Profile link: Avatar + username */}
          <Link
            href={user?.username ? `/@${user.username}` : "/login"}
            className="group flex w-full items-center gap-3.5 rounded-xl px-3 py-2 mx-0 transition-colors duration-200 hover:bg-muted focus:outline-none"
          >
            <div className="flex items-center justify-center shrink-0">
              <UserAvatar
                src={user?.avatar}
                username={user?.username || "rizwanahmad"}
                size="sm"
                className={isProfileActive ? "ring-2 ring-primary" : ""}
              />
            </div>
            <div className="hidden lg:flex flex-col truncate">
              <span
                className={`text-sm truncate font-medium ${
                  isProfileActive
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground group-hover:text-foreground"
                }`}
              >
                {user?.username || "rizwanahmad"}
              </span>
            </div>
          </Link>

          <div className="hidden lg:block px-2 py-0.5">
            <Separator className="bg-border" />
          </div>

          {/* Theme toggle & Settings */}
          <div className="flex items-center justify-center lg:justify-between px-3 py-1">
            <span className="hidden lg:inline text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Appearance
            </span>
            <ThemeToggle />
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={() => setShowLogout(true)}
            className="flex items-center gap-3.5 px-3 py-2 rounded-xl w-full text-left text-muted-foreground hover:bg-muted hover:text-red-500 transition-colors duration-200 group cursor-pointer mb-0.5"
          >
            <div className="flex items-center justify-center shrink-0">
              <LogOut
                size={20}
                className="group-hover:text-red-500 transition-colors duration-200 stroke-[1.75]"
              />
            </div>
            <span className="hidden lg:block text-sm group-hover:text-red-500 transition-colors duration-200 font-medium">
              Log out
            </span>
          </button>
        </div>

      </aside>

      {/* Post Creation Modal */}
      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogout} onOpenChange={setShowLogout}>
        <AlertDialogContent className="bg-card border-border text-foreground max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold text-foreground">
              Log out of InstaClone?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              You can always log back in anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col gap-2 pt-2">
            <AlertDialogAction
              onClick={handleLogout}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold h-10 rounded-xl"
            >
              Log Out
            </AlertDialogAction>
            <AlertDialogCancel
              onClick={() => setShowLogout(false)}
              className="w-full bg-muted border-input text-foreground hover:bg-muted/80 h-10 rounded-xl"
            >
              Cancel
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
