"use client";

import React, { useState } from "react";
import { X, Flag, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetType?: "post" | "reel" | "comment" | "user" | "story";
  targetId?: string;
}

const REPORT_REASONS = [
  { id: "SPAM", label: "It's spam" },
  { id: "NUDITY", label: "Nudity or sexual activity" },
  { id: "HATE_SPEECH", label: "Hate speech or symbols" },
  { id: "VIOLENCE", label: "Violence or dangerous organizations" },
  { id: "HARASSMENT", label: "Bullying or harassment" },
  { id: "FALSE_INFORMATION", label: "False information or scam" },
  { id: "OTHER", label: "Something else" },
];

export const ReportModal: React.FC<ReportModalProps> = ({
  open,
  onOpenChange,
  targetType = "post",
  targetId,
}) => {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) {
      toast.error("Please select a reason");
      return;
    }

    setIsSubmitting(true);

    // Simulate submit
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Thanks for reporting. We use these reports to keep our community safe.");
      setSelectedReason("");
      setDescription("");
      onOpenChange(false);
    }, 600);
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
          className="relative w-full max-w-md bg-card text-card-foreground border border-border rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-red-500" />
              <h3 className="font-bold text-sm text-foreground">Report</h3>
            </div>
            <button
              onClick={() => onOpenChange(false)}
              className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-5 flex-1 overflow-y-auto space-y-4">
            <p className="text-xs text-muted-foreground">
              Why are you reporting this {targetType}? Your report is anonymous, except if you are reporting an intellectual property infringement.
            </p>

            {/* Reasons List */}
            <div className="space-y-1.5">
              {REPORT_REASONS.map((reason) => {
                const isSelected = selectedReason === reason.id;
                return (
                  <label
                    key={reason.id}
                    onClick={() => setSelectedReason(reason.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border/60 hover:bg-muted/40 text-foreground/80"
                    }`}
                  >
                    <span>{reason.label}</span>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40"
                      }`}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Optional Description */}
            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-semibold text-foreground">
                Additional Details (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Provide more context..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border bg-muted/30 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>

            <Button
              type="submit"
              disabled={!selectedReason || isSubmitting}
              className="w-full rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
              ) : null}
              <span>Submit Report</span>
            </Button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
