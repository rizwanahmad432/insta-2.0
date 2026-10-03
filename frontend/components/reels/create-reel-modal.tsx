"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  X,
  ArrowLeft,
  Video,
  Film,
  UploadCloud,
  Music,
  Hash,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  Sliders,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CreateReelModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const CreateReelModal: React.FC<CreateReelModalProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
}) => {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [step, setStep] = useState<"upload" | "details" | "uploading">("upload");

  // Video file state
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);

  // Metadata state
  const [caption, setCaption] = useState<string>("");
  const [audioName, setAudioName] = useState<string>("");
  const [hashtags, setHashtags] = useState<string>("");
  const [shareToFeed, setShareToFeed] = useState<boolean>(true);

  // Upload state
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState<boolean>(false);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Sync prop open state
  useEffect(() => {
    if (propIsOpen !== undefined) {
      setIsOpen(propIsOpen);
    }
  }, [propIsOpen]);

  // Global event listener
  useEffect(() => {
    const handleGlobalOpen = () => setIsOpen(true);
    window.addEventListener("open-create-reel", handleGlobalOpen);
    return () => {
      window.removeEventListener("open-create-reel", handleGlobalOpen);
    };
  }, []);

  const handleClose = () => {
    if (videoFile && step !== "uploading") {
      setShowDiscardConfirm(true);
    } else {
      forceClose();
    }
  };

  const forceClose = () => {
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);

    setVideoFile(null);
    setVideoPreviewUrl(null);
    setCoverFile(null);
    setCoverPreviewUrl(null);
    setCaption("");
    setAudioName("");
    setHashtags("");
    setStep("upload");
    setUploadProgress(0);
    setShowDiscardConfirm(false);
    setIsOpen(false);
    if (propOnClose) propOnClose();
  };

  const handleVideoSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    const allowedTypes = [
      "video/mp4",
      "video/quicktime",
      "video/webm",
      "video/x-msvideo",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select an MP4, MOV, or WebM video");
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error(
        `Video size (${(file.size / (1024 * 1024)).toFixed(1)}MB) must be less than 100MB`
      );
      return;
    }

    const url = URL.createObjectURL(file);
    setVideoFile(file);
    setVideoPreviewUrl(url);
    setStep("details");
  };

  const handleCoverSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    if (!file.type.startsWith("image/")) {
      toast.error("Cover must be an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Cover image exceeds 5MB limit");
      return;
    }

    if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    setCoverFile(file);
    setCoverPreviewUrl(URL.createObjectURL(file));
  };

  const handleShareReel = async () => {
    if (!videoFile) return;

    setStep("uploading");
    setUploadProgress(15);

    // Simulate progress while uploading
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.floor(Math.random() * 15) + 5;
      });
    }, 400);

    try {
      const formData = new FormData();
      formData.append("video", videoFile);
      if (coverFile) {
        formData.append("cover", coverFile);
      }
      if (caption.trim()) {
        formData.append("caption", caption.trim());
      }
      if (audioName.trim()) {
        formData.append("audioName", audioName.trim());
      }

      // Format hashtags
      if (hashtags.trim()) {
        const tags = hashtags
          .split(/[,\s]+/)
          .map((t) => t.replace(/^#/, "").trim())
          .filter(Boolean);
        formData.append("hashtags", JSON.stringify(tags));
      }

      await api.post("/reels", formData);

      clearInterval(progressInterval);
      setUploadProgress(100);

      toast.success("Reel shared successfully!");
      queryClient.invalidateQueries({ queryKey: ["reels-feed"] });
      queryClient.invalidateQueries({ queryKey: ["profile-reels"] });
      queryClient.invalidateQueries({ queryKey: ["explore-reels"] });

      setTimeout(() => {
        forceClose();
      }, 700);
    } catch (err: unknown) {
      clearInterval(progressInterval);
      setStep("details");
      const axiosErr = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const message =
        axiosErr.response?.data?.message ||
        axiosErr.message ||
        "Failed to create reel";
      toast.error(message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-xs"
      />

      {/* Discard Confirmation Dialog */}
      <AnimatePresence>
        {showDiscardConfirm && (
          <div className="absolute inset-0 z-60 flex items-center justify-center p-4 bg-black/50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xs bg-card border border-border rounded-2xl p-5 shadow-2xl text-center space-y-3"
            >
              <h3 className="font-semibold text-base text-foreground">
                Discard Reel?
              </h3>
              <p className="text-xs text-muted-foreground">
                If you leave now, your video edits and details will not be saved.
              </p>
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={forceClose}
                  className="w-full py-2 text-sm font-semibold text-red-500 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                >
                  Discard
                </button>
                <button
                  onClick={() => setShowDiscardConfirm(false)}
                  className="w-full py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-3xl bg-card text-card-foreground border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          {step === "details" ? (
            <button
              onClick={() => setStep("upload")}
              className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-6" />
          )}

          <h2 className="font-semibold text-sm sm:text-base">
            {step === "upload" && "Create New Reel"}
            {step === "details" && "Reel Details"}
            {step === "uploading" && "Sharing Reel..."}
          </h2>

          {step === "details" ? (
            <button
              onClick={handleShareReel}
              className="text-sm font-semibold text-[#0095F6] hover:text-[#0077c5] transition-colors cursor-pointer"
            >
              Share
            </button>
          ) : (
            <button
              onClick={handleClose}
              className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto">
          {/* STEP 1: UPLOAD */}
          {step === "upload" && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleVideoSelect(e.dataTransfer.files);
              }}
              className="flex flex-col items-center justify-center p-8 sm:p-14 text-center min-h-[420px] gap-4"
            >
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                <Film className="w-10 h-10" />
              </div>

              <h3 className="font-semibold text-lg sm:text-xl">
                Drag videos here
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-sm">
                Share high quality vertical clips (MP4, MOV, WebM). Up to 100MB.
              </p>

              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm,video/x-msvideo"
                onChange={(e) => handleVideoSelect(e.target.files)}
                className="hidden"
              />

              <Button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="mt-2 rounded-xl bg-[#0095F6] hover:bg-[#0081d6] text-white px-6 font-semibold cursor-pointer"
              >
                Select from computer
              </Button>
            </div>
          )}

          {/* STEP 2: DETAILS */}
          {step === "details" && videoPreviewUrl && (
            <div className="grid grid-cols-1 md:grid-cols-2 min-h-[460px]">
              {/* Left Side: Video Preview */}
              <div className="relative bg-black flex flex-col items-center justify-center p-2">
                <div className="relative w-full max-w-[260px] aspect-[9/16] rounded-xl overflow-hidden bg-muted shadow-lg">
                  <video
                    src={videoPreviewUrl}
                    controls
                    loop
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Trim UI Slider (Design only) */}
                <div className="w-full max-w-[260px] mt-3 px-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Trim Duration</span>
                  </div>
                  <span>Full Video</span>
                </div>
              </div>

              {/* Right Side: Form Inputs */}
              <div className="p-5 flex flex-col gap-4 border-t md:border-t-0 md:border-l border-border bg-card">
                {/* Caption */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-foreground">
                      Caption
                    </label>
                    <span className="text-muted-foreground">
                      {caption.length} / 2,200
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={2200}
                    placeholder="Write a caption for your reel..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-muted/30 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  />
                </div>

                {/* Audio Name */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-primary" />
                    <span>Audio Track Name</span>
                  </label>
                  <input
                    type="text"
                    placeholder={`Original audio · ${currentUser?.username || "me"}`}
                    value={audioName}
                    onChange={(e) => setAudioName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-muted/30 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Hashtags */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-primary" />
                    <span>Hashtags</span>
                  </label>
                  <input
                    type="text"
                    placeholder="reels, viral, funny (separated by commas)"
                    value={hashtags}
                    onChange={(e) => setHashtags(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-muted/30 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Cover Image Upload (Optional) */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-primary" />
                    <span>Cover Photo (Optional)</span>
                  </label>

                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleCoverSelect(e.target.files)}
                    className="hidden"
                  />

                  <div className="flex items-center gap-3">
                    {coverPreviewUrl ? (
                      <div className="relative w-12 h-16 rounded-lg overflow-hidden border border-border shrink-0">
                        <Image
                          src={coverPreviewUrl}
                          alt="Cover preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : null}

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => coverInputRef.current?.click()}
                      className="text-xs rounded-xl cursor-pointer"
                    >
                      {coverFile ? "Change Cover" : "Upload Custom Cover"}
                    </Button>
                  </div>
                </div>

                {/* Share to feed toggle */}
                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Also share to Feed
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Your reel will appear on your profile grid
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={shareToFeed}
                    onChange={(e) => setShareToFeed(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-primary cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: UPLOADING */}
          {step === "uploading" && (
            <div className="flex flex-col items-center justify-center p-12 text-center min-h-[400px] gap-4">
              <div className="relative w-20 h-20 flex items-center justify-center">
                {uploadProgress >= 100 ? (
                  <CheckCircle2 className="w-16 h-16 text-emerald-500 animate-in zoom-in-50" />
                ) : (
                  <Loader2 className="w-16 h-16 text-primary animate-spin" />
                )}
              </div>

              <div className="space-y-1">
                <h3 className="font-semibold text-base sm:text-lg">
                  {uploadProgress >= 100
                    ? "Reel Shared!"
                    : "Sharing your reel..."}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Processing video encoding and publishing to your followers.
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-full max-w-xs h-2 bg-muted rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-primary transition-all duration-300 ease-out"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
