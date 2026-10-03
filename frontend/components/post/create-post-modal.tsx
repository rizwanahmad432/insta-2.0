"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  X,
  ArrowLeft,
  Image as ImageIcon,
  Smile,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Crop,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/auth.store";
import { useCreatePost } from "@/hooks/use-create-post";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CreatePostModalProps {
  isOpen?: boolean;
  open?: boolean;
  onClose?: () => void;
}

type AspectRatioType = "1/1" | "4/5" | "16/9" | "original";

const ASPECT_CONFIG: Record<AspectRatioType, { label: string; class: string }> = {
  original: { label: "Original", class: "aspect-auto" },
  "1/1": { label: "1:1 Square", class: "aspect-square" },
  "4/5": { label: "4:5 Portrait", class: "aspect-[4/5]" },
  "16/9": { label: "16:9 Landscape", class: "aspect-[16/9]" },
};

const FAST_EMOJIS = ["❤️", "🔥", "✨", "👏", "😍", "😂", "🙌", "💯"];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen: propIsOpen,
  open: propOpen,
  onClose: propOnClose,
}) => {
  const router = useRouter();
  const currentUser = useAuthStore((state) => state.user);
  const { mutateAsync: createPost, isPending } = useCreatePost();

  const initialOpen = propOpen !== undefined ? propOpen : Boolean(propIsOpen);
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [step, setStep] = useState<"select" | "crop" | "details">("select");

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [aspectRatio, setAspectRatio] = useState<AspectRatioType>("1/1");
  const [showAspectMenu, setShowAspectMenu] = useState(false);

  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const effectiveOpen = propOpen !== undefined ? propOpen : propIsOpen;

  // Sync prop open state or listen for global event
  useEffect(() => {
    if (effectiveOpen !== undefined) {
      setIsOpen(effectiveOpen);
    }
  }, [effectiveOpen]);

  useEffect(() => {
    const handleGlobalOpen = () => {
      setIsOpen(true);
    };

    window.addEventListener("open-create-post", handleGlobalOpen);
    return () => {
      window.removeEventListener("open-create-post", handleGlobalOpen);
    };
  }, []);

  const handleClose = () => {
    if (selectedFiles.length > 0) {
      setShowDiscardConfirm(true);
    } else {
      forceClose();
    }
  };

  const forceClose = () => {
    // Revoke object URLs to avoid memory leaks
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setSelectedFiles([]);
    setPreviewUrls([]);
    setActiveImageIndex(0);
    setCaption("");
    setLocation("");
    setStep("select");
    setShowDiscardConfirm(false);
    setIsOpen(false);
    if (propOnClose) propOnClose();
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    const newUrls: string[] = [];

    Array.from(files).forEach((file) => {
      if (file.type.startsWith("image/")) {
        validFiles.push(file);
        newUrls.push(URL.createObjectURL(file));
      }
    });

    if (validFiles.length === 0) {
      toast.error("Please select valid image files (JPG, PNG, WEBP)");
      return;
    }

    const combinedFiles = [...selectedFiles, ...validFiles].slice(0, 10);
    const combinedUrls = [...previewUrls, ...newUrls].slice(0, 10);

    setSelectedFiles(combinedFiles);
    setPreviewUrls(combinedUrls);
    setStep("crop");
  };

  const removeImage = (index: number) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    const updatedUrls = previewUrls.filter((_, i) => i !== index);

    URL.revokeObjectURL(previewUrls[index]);
    setSelectedFiles(updatedFiles);
    setPreviewUrls(updatedUrls);

    if (updatedFiles.length === 0) {
      setStep("select");
      setActiveImageIndex(0);
    } else if (activeImageIndex >= updatedFiles.length) {
      setActiveImageIndex(updatedFiles.length - 1);
    }
  };

  const handleShare = async () => {
    if (selectedFiles.length === 0 || isPending) return;

    // Parse hashtags from caption
    const extractedHashtags = (caption.match(/#[a-zA-Z0-9_]+/g) || []).map((t) =>
      t.replace(/^#/, "")
    );

    try {
      const newPost = await createPost({
        images: selectedFiles,
        caption: caption.trim(),
        location: location.trim(),
        hashtags: extractedHashtags,
      });

      forceClose();
      if (newPost?.id) {
        router.push(`/p/${newPost.id}`);
      }
    } catch {
      // Toast handled by hook
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div
            key="create-post-modal-container"
            className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 overflow-hidden"
          >
            {/* Backdrop */}
            <motion.div
              key="create-post-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="fixed inset-0 bg-black/75 backdrop-blur-xs cursor-pointer"
            />

            {/* Modal Window */}
            <motion.div
              key="create-post-window"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
          className={cn(
            "relative z-10 bg-card sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-border transition-all duration-300",
            step === "details"
              ? "w-full max-w-4xl h-full sm:h-[680px] max-h-[90vh]"
              : "w-full max-w-lg h-full sm:h-[600px] max-h-[85vh]"
          )}
        >
          {/* Header */}
          <div className="h-12 px-4 flex items-center justify-between border-b border-border shrink-0">
            {step === "crop" ? (
              <button
                type="button"
                onClick={() => setStep("select")}
                className="text-foreground hover:opacity-75 transition-opacity cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : step === "details" ? (
              <button
                type="button"
                onClick={() => setStep("crop")}
                className="text-foreground hover:opacity-75 transition-opacity cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-5" />
            )}

            <h2 className="text-sm font-bold text-foreground">
              {step === "select"
                ? "Create new post"
                : step === "crop"
                ? "Crop"
                : "Create new post"}
            </h2>

            {step === "crop" ? (
              <button
                type="button"
                onClick={() => setStep("details")}
                className="text-sm font-bold text-[#0095F6] hover:text-blue-600 transition-colors cursor-pointer"
              >
                Next
              </button>
            ) : step === "details" ? (
              <button
                type="button"
                disabled={isPending}
                onClick={handleShare}
                className="text-sm font-bold text-[#0095F6] hover:text-blue-600 disabled:opacity-40 transition-colors cursor-pointer"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Share"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleClose}
                className="text-foreground hover:opacity-75 transition-opacity cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* STEP 1: SELECT FILES / DRAG & DROP */}
          {step === "select" && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileSelect(e.dataTransfer.files);
              }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4"
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFileSelect(e.target.files)}
                className="hidden"
              />

              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center text-foreground">
                <ImageIcon className="w-10 h-10 stroke-[1.5]" />
              </div>

              <div className="space-y-1">
                <p className="text-lg font-bold text-foreground">
                  Drag photos and videos here
                </p>
                <p className="text-xs text-muted-foreground">
                  Supports up to 10 images (JPEG, PNG, WEBP)
                </p>
              </div>

              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white font-bold text-xs shadow-md shadow-pink-500/20 cursor-pointer"
              >
                Select from computer
              </Button>
            </div>
          )}

          {/* STEP 2: CROP & CAROUSEL PREVIEW */}
          {step === "crop" && (
            <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden select-none">
              <div
                className={cn(
                  "relative w-full h-full max-h-[500px] flex items-center justify-center",
                  ASPECT_CONFIG[aspectRatio].class
                )}
              >
                {previewUrls[activeImageIndex] && (
                  <Image
                    src={previewUrls[activeImageIndex]}
                    alt="Preview"
                    fill
                    className="object-contain"
                  />
                )}
              </div>

              {/* Carousel Arrows */}
              {previewUrls.length > 1 && activeImageIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveImageIndex((prev) => prev - 1)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer z-10"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {previewUrls.length > 1 && activeImageIndex < previewUrls.length - 1 && (
                <button
                  type="button"
                  onClick={() => setActiveImageIndex((prev) => prev + 1)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer z-10"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

              {/* Bottom Controls: Aspect Ratio + Delete Slide */}
              <div className="absolute bottom-4 inset-x-4 flex items-center justify-between z-20">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAspectMenu(!showAspectMenu)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-xs font-semibold hover:bg-black/80 transition-colors cursor-pointer"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>{ASPECT_CONFIG[aspectRatio].label}</span>
                  </button>

                  {/* Aspect Ratio Menu */}
                  {showAspectMenu && (
                    <div className="absolute bottom-9 left-0 bg-card border border-border rounded-xl shadow-xl p-1 text-xs space-y-0.5 min-w-[120px]">
                      {(Object.keys(ASPECT_CONFIG) as AspectRatioType[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setAspectRatio(key);
                            setShowAspectMenu(false);
                          }}
                          className={cn(
                            "w-full px-3 py-1.5 rounded-lg text-left font-medium transition-colors cursor-pointer",
                            aspectRatio === key
                              ? "bg-primary/20 text-foreground font-bold"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted"
                          )}
                        >
                          {ASPECT_CONFIG[key].label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Delete Slide Button */}
                <button
                  type="button"
                  onClick={() => removeImage(activeImageIndex)}
                  className="p-2 rounded-full bg-black/60 backdrop-blur-xs text-white hover:bg-rose-600 transition-colors cursor-pointer"
                  aria-label="Remove image"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DETAILS (DESKTOP SIDE-BY-SIDE / MOBILE STACKED) */}
          {step === "details" && (
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Left: Image Carousel (Desktop 55%) */}
              <div className="relative w-full md:w-[55%] h-[260px] md:h-full bg-black flex items-center justify-center shrink-0">
                {previewUrls[activeImageIndex] && (
                  <Image
                    src={previewUrls[activeImageIndex]}
                    alt="Preview"
                    fill
                    className="object-contain"
                  />
                )}

                {previewUrls.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
                    {previewUrls.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImageIndex(i)}
                        className={cn(
                          "h-1.5 rounded-full transition-all cursor-pointer",
                          i === activeImageIndex ? "w-5 bg-white" : "w-1.5 bg-white/50"
                        )}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Caption, Location, User Info (Desktop 45%) */}
              <div className="flex-1 flex flex-col divide-y divide-border overflow-y-auto">
                {/* Author Info Header */}
                <div className="p-4 flex items-center gap-3">
                  <UserAvatar
                    src={currentUser?.avatar}
                    username={currentUser?.username || "user"}
                    size="sm"
                  />
                  <span className="text-sm font-bold text-foreground">
                    {currentUser?.username}
                  </span>
                </div>

                {/* Caption Textarea & Character Counter */}
                <div className="p-4 space-y-2 flex-1 flex flex-col">
                  <textarea
                    rows={6}
                    maxLength={2200}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Write a caption..."
                    className="w-full flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-none leading-relaxed"
                  />

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                    {/* Emoji Shortcuts */}
                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                      <Smile className="w-4 h-4 text-muted-foreground shrink-0 mr-1" />
                      {FAST_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setCaption((prev) => prev + emoji)}
                          className="hover:scale-125 transition-transform text-sm cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>

                    <span className="font-mono shrink-0 pl-2">
                      {caption.length}/2,200
                    </span>
                  </div>
                </div>

                {/* Location Input */}
                <div className="p-3.5 flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                  <input
                    type="text"
                    maxLength={100}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Add location"
                    className="w-full bg-transparent text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    )}
  </AnimatePresence>

  {/* Discard Post Confirmation Dialog */}
  <AnimatePresence>
    {showDiscardConfirm && (
      <div
        key="discard-confirm-dialog-overlay"
        className="fixed inset-0 z-60 flex items-center justify-center p-4"
      >
        <motion.div
          key="discard-confirm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowDiscardConfirm(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />
        <motion.div
          key="discard-confirm-card"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative z-10 w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl overflow-hidden divide-y divide-border text-center"
        >
          <div className="p-6 space-y-1.5">
            <h3 className="text-base font-bold text-foreground">Discard post?</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              If you leave, your edits and selected photos will not be saved.
            </p>
          </div>
          <div className="flex flex-col">
            <button
              type="button"
              onClick={forceClose}
              className="py-3.5 text-sm font-bold text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => setShowDiscardConfirm(false)}
              className="py-3.5 text-sm font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
</>
);
};
