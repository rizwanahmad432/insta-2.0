"use client";

import React, { useState } from "react";
import { X, MapPin, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUpdatePost } from "@/hooks/use-update-post";
import { Button } from "@/components/ui/button";

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  initialCaption?: string | null;
  initialLocation?: string | null;
}

export const EditPostModal: React.FC<EditPostModalProps> = ({
  isOpen,
  onClose,
  postId,
  initialCaption = "",
  initialLocation = "",
}) => {
  const { mutateAsync: updatePost, isPending } = useUpdatePost();
  const [caption, setCaption] = useState(initialCaption || "");
  const [location, setLocation] = useState(initialLocation || "");

  const handleSave = async () => {
    try {
      await updatePost({
        postId,
        caption: caption.trim(),
        location: location.trim(),
      });
      onClose();
    } catch {
      // Handled by hook toast
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative z-10 w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="h-12 px-4 flex items-center justify-between border-b border-border">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
            <h2 className="text-sm font-bold text-foreground">Edit info</h2>
            <button
              type="button"
              disabled={isPending}
              onClick={handleSave}
              className="text-xs font-bold text-[#0095F6] hover:text-blue-600 disabled:opacity-50 cursor-pointer"
            >
              {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Done"}
            </button>
          </div>

          {/* Form */}
          <div className="p-4 space-y-4">
            {/* Caption */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Caption</label>
              <textarea
                rows={5}
                maxLength={2200}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption..."
                className="w-full p-3 rounded-xl bg-muted border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary resize-none"
              />
              <div className="text-right text-[10px] text-muted-foreground font-mono">
                {caption.length}/2,200
              </div>
            </div>

            {/* Location */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Location</label>
              <div className="relative flex items-center">
                <MapPin className="absolute left-3 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  maxLength={100}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Add location"
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-muted border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
