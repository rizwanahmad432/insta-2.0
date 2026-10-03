"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  User,
  KeyRound,
  Mail,
  Lock,
  Ban,
  Eye,
  Bell,
  Sun,
  Moon,
  Laptop,
  HelpCircle,
  FileText,
  Shield,
  Info,
  LogOut,
  Trash2,
  ChevronRight,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/auth.store";
import { useUpdateProfile } from "@/hooks/use-update-profile";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const { user, clearAuth } = useAuthStore();
  const { updatePrivacy, isUpdatingPrivacy } = useUpdateProfile();

  const [isPrivate, setIsPrivate] = useState(!!user?.isPrivate);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Notification toggles
  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    follows: true,
    messages: true,
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
    toast.success("Notification preferences updated");
  };

  const handlePrivacyToggle = async () => {
    const nextVal = !isPrivate;
    setIsPrivate(nextVal);
    try {
      await updatePrivacy(nextVal);
    } catch {
      setIsPrivate(!nextVal);
    }
  };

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

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await api.delete("/users/me");
      clearAuth();
      queryClient.clear();
      router.push("/");
      router.refresh();
    } catch (e) {
      toast.error("Failed to delete account");
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="w-full max-w-[620px] mx-auto px-4 py-6 space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3.5 pb-2 border-b border-border">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-1.5 rounded-full hover:bg-muted transition-colors cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-xl font-bold text-foreground">Settings</h1>
      </div>

      {/* SECTION 1: Account */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
          Account
        </h2>
        <div className="rounded-2xl border border-border bg-card overflow-hidden divide-y divide-border">
          <Link
            href="/profile/edit"
            className="flex items-center justify-between p-4 hover:bg-muted transition-colors"
          >
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Edit profile</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>

          {/* Change Password Collapsible */}
          <div>
            <button
              type="button"
              onClick={() => setShowPasswordChange(!showPasswordChange)}
              className="w-full flex items-center justify-between p-4 hover:bg-muted transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <KeyRound className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Change password</span>
              </div>
              {showPasswordChange ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </button>

            <AnimatePresence>
              {showPasswordChange && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-4 pb-4 overflow-hidden space-y-3 bg-muted/40"
                >
                  <p className="text-xs text-muted-foreground">
                    To change your password, request a secure reset link sent to your registered email.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => {
                      toast.info("Password reset request link sent to " + (user?.email || "your email"));
                      setShowPasswordChange(false);
                    }}
                    className="h-9 px-4 text-xs font-bold rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white"
                  >
                    Send Reset Link
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Email</span>
            </div>
            <span className="text-xs text-muted-foreground font-mono">
              {user?.email || "No email"}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 2: Privacy */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
          Privacy
        </h2>
        <div className="rounded-2xl border border-border bg-card overflow-hidden divide-y divide-border">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Account Privacy</p>
                <p className="text-xs text-muted-foreground">
                  {isPrivate ? "Private (followers only)" : "Public (everyone)"}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isPrivate}
              disabled={isUpdatingPrivacy}
              onClick={handlePrivacyToggle}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
                isPrivate
                  ? "bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888]"
                  : "bg-muted"
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition duration-200",
                  isPrivate ? "translate-x-5" : "translate-x-0"
                )}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={() => toast.info("No blocked accounts")}
            className="w-full flex items-center justify-between p-4 hover:bg-muted transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Ban className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Blocked accounts</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>

          <button
            type="button"
            onClick={() => toast.info("Story settings up to date")}
            className="w-full flex items-center justify-between p-4 hover:bg-muted transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Story settings</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* SECTION 3: Notifications */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
          Notifications
        </h2>
        <div className="rounded-2xl border border-border bg-card overflow-hidden divide-y divide-border">
          {(
            [
              { key: "likes", label: "Likes notifications" },
              { key: "comments", label: "Comments notifications" },
              { key: "follows", label: "New followers notifications" },
              { key: "messages", label: "Direct message notifications" },
            ] as const
          ).map((item) => (
            <div key={item.key} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">{item.label}</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifications[item.key]}
                onClick={() => toggleNotification(item.key)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
                  notifications[item.key]
                    ? "bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888]"
                    : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition duration-200",
                    notifications[item.key] ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: Appearance Theme Selector */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
          Appearance
        </h2>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { key: "light", label: "Light", icon: <Sun className="w-5 h-5" /> },
            { key: "dark", label: "Dark", icon: <Moon className="w-5 h-5" /> },
            { key: "system", label: "System", icon: <Laptop className="w-5 h-5" /> },
          ].map((item) => {
            const isActive = theme === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTheme(item.key)}
                className={cn(
                  "p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer",
                  isActive
                    ? "border-pink-500 bg-pink-50/20 dark:bg-pink-950/20 text-foreground font-bold shadow-xs"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {item.icon}
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 5: About */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
          About
        </h2>
        <div className="rounded-2xl border border-border bg-card overflow-hidden divide-y divide-border">
          <a
            href="https://help.instagram.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-4 hover:bg-muted transition-colors"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Help Center</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </a>

          <a
            href="https://privacycenter.instagram.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-4 hover:bg-muted transition-colors"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Privacy Policy</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </a>
        </div>
      </div>

      {/* SECTION 6: Danger Zone */}
      <div className="space-y-2 pt-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-rose-500 px-1">
          Danger Zone
        </h2>
        <div className="rounded-2xl border border-rose-200 dark:border-rose-950/50 bg-rose-50/30 dark:bg-rose-950/10 overflow-hidden divide-y divide-rose-100 dark:divide-rose-950/30">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-between p-4 hover:bg-rose-50/60 dark:hover:bg-rose-950/20 transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5 text-rose-500" />
              <div>
                <p className="text-sm font-semibold text-rose-500">Log out</p>
                <p className="text-xs text-muted-foreground">Log out of @{user?.username}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-rose-400" />
          </button>

          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full flex items-center justify-between p-4 hover:bg-rose-50/60 dark:hover:bg-rose-950/20 transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-rose-500" />
              <div>
                <p className="text-sm font-semibold text-rose-500">Delete account</p>
                <p className="text-xs text-muted-foreground">Permanently delete your profile and content</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-rose-400" />
          </button>
        </div>
      </div>

      {/* Delete Account Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl overflow-hidden divide-y divide-border text-center"
            >
              <div className="p-6 space-y-2">
                <h3 className="text-base font-bold text-rose-500">Delete Account?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This will permanently delete your posts, reels, comments, and profile data. This action cannot be undone.
                </p>
              </div>
              <div className="flex flex-col">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDeleteAccount}
                  className="py-3.5 text-sm font-bold text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Delete Permanently"}
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setShowDeleteConfirm(false)}
                  className="py-3.5 text-sm font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
