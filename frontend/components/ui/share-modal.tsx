"use client";

import React, { useState } from "react";
import { X, Link2, Check, Share2, QrCode } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url?: string;
  title?: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  open,
  onOpenChange,
  url,
  title = "Instagram Post",
}) => {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          url: shareUrl,
        });
        onOpenChange(false);
      } catch {}
    } else {
      handleCopy();
    }
  };

  const handleShareWhatsApp = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
      `${title} ${shareUrl}`
    )}`;
    window.open(waUrl, "_blank");
  };

  const handleShareTwitter = () => {
    const twUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      `${title}`
    )}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twUrl, "_blank");
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onOpenChange(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-sm bg-card text-card-foreground border border-border rounded-2xl shadow-2xl overflow-hidden z-10 p-5 space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-border/50">
            <h3 className="font-bold text-sm text-foreground">Share</h3>
            <button
              onClick={() => onOpenChange(false)}
              className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Social Shortcuts */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <button
              onClick={handleShareWhatsApp}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border/60 hover:bg-muted/40 transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">
                WA
              </div>
              <span className="text-[11px] font-medium text-foreground">
                WhatsApp
              </span>
            </button>

            <button
              onClick={handleShareTwitter}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border/60 hover:bg-muted/40 transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold text-sm">
                𝕏
              </div>
              <span className="text-[11px] font-medium text-foreground">
                Twitter / X
              </span>
            </button>

            <button
              onClick={() => setShowQr((prev) => !prev)}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border/60 hover:bg-muted/40 transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <QrCode className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-medium text-foreground">
                QR Code
              </span>
            </button>
          </div>

          {/* QR Code Expanded View */}
          {showQr && (
            <div className="flex flex-col items-center justify-center p-4 bg-muted/30 rounded-xl border border-border/50 text-center gap-2">
              <div className="w-28 h-28 bg-white p-2 rounded-lg flex items-center justify-center shadow-xs">
                {/* Simulated QR Code Graphic */}
                <div className="w-full h-full border-2 border-black grid grid-cols-4 gap-0.5 p-1">
                  <div className="bg-black" />
                  <div className="bg-black" />
                  <div className="bg-transparent" />
                  <div className="bg-black" />
                  <div className="bg-transparent" />
                  <div className="bg-black" />
                  <div className="bg-black" />
                  <div className="bg-transparent" />
                  <div className="bg-black" />
                  <div className="bg-transparent" />
                  <div className="bg-black" />
                  <div className="bg-black" />
                  <div className="bg-black" />
                  <div className="bg-black" />
                  <div className="bg-transparent" />
                  <div className="bg-black" />
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground">
                Scan with phone camera
              </span>
            </div>
          )}

          {/* Copy Link Input Bar */}
          <div className="flex items-center gap-2 p-1.5 pl-3 rounded-xl bg-muted/40 border border-border">
            <span className="text-xs text-muted-foreground truncate flex-1 font-mono">
              {shareUrl}
            </span>

            <Button
              size="sm"
              onClick={handleCopy}
              className="rounded-lg h-7 px-3 text-xs font-semibold cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 mr-1 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3 h-3 mr-1" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>

          {/* Native Share Option */}
          {typeof navigator !== "undefined" && "share" in navigator && (
            <Button
              variant="outline"
              onClick={handleNativeShare}
              className="w-full rounded-xl text-xs font-semibold border-border hover:bg-muted cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 mr-1.5" />
              <span>More Share Options</span>
            </Button>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
