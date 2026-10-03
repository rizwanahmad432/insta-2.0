"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Link2, Settings, ShieldAlert, Ban, EyeOff, Share2, QrCode, Archive } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ProfileOptionsMenuProps {
  isOwnProfile: boolean;
  username: string;
  className?: string;
}

export const ProfileOptionsMenu: React.FC<ProfileOptionsMenuProps> = ({
  isOwnProfile,
  username,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/profile/${username}`);
      toast.success("Profile link copied to clipboard!");
    }
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(
          "p-2 rounded-xl text-foreground hover:bg-muted transition-colors cursor-pointer",
          className
        )}
        aria-label="Profile options"
      >
        <MoreHorizontal className="w-5 h-5" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl overflow-hidden divide-y divide-border text-sm"
            >
              {isOwnProfile ? (
                <>
                  <Link
                    href="/settings"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted transition-colors font-medium text-foreground"
                  >
                    <Settings className="w-4 h-4 text-muted-foreground" />
                    <span>Settings and privacy</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      toast.info("QR Code feature coming soon");
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-muted transition-colors font-medium text-foreground text-left cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-muted-foreground" />
                    <span>QR code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toast.info("Archive feature coming soon");
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-muted transition-colors font-medium text-foreground text-left cursor-pointer"
                  >
                    <Archive className="w-4 h-4 text-muted-foreground" />
                    <span>Archive</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      toast.error(`Report submitted for @${username}`);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-rose-500/10 text-rose-500 font-bold text-left cursor-pointer transition-colors"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>Report</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toast.error(`Blocked @${username}`);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-rose-500/10 text-rose-500 font-bold text-left cursor-pointer transition-colors"
                  >
                    <Ban className="w-4 h-4" />
                    <span>Block</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toast.info(`Restricted @${username}`);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-muted text-foreground font-medium text-left cursor-pointer transition-colors"
                  >
                    <EyeOff className="w-4 h-4 text-muted-foreground" />
                    <span>Restrict</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-muted text-foreground font-medium text-left cursor-pointer transition-colors"
                  >
                    <Link2 className="w-4 h-4 text-muted-foreground" />
                    <span>Copy profile URL</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toast.info("Share profile feature coming soon");
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-muted text-foreground font-medium text-left cursor-pointer transition-colors"
                  >
                    <Share2 className="w-4 h-4 text-muted-foreground" />
                    <span>Share profile...</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-3.5 text-center font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
