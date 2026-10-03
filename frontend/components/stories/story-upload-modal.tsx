"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, CloudUpload, Film, Image as ImageIcon, Loader2, X } from "lucide-react";
import { GradientButton } from "@/components/ui/gradient-button";
import api from "@/lib/axios";

export interface StoryUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const StoryUploadModal: React.FC<StoryUploadModalProps> = ({
  open,
  onOpenChange,
}) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [caption, setCaption] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  if (!open) return null;

  const handleFileSelect = (file: File) => {
    if (!file) return;

    const isVideo = file.type.startsWith("video/");
    setMediaType(isVideo ? "video" : "image");
    setSelectedFile(file);

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleClose = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setCaption("");
    onOpenChange(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("media", selectedFile);
    if (caption.trim()) {
      formData.append("caption", caption.trim());
    }

    try {
      await api.post("/stories", formData);

      toast.success("Story added successfully!");
      queryClient.invalidateQueries({ queryKey: ["stories-feed"] });
      handleClose();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      const msg = error.response?.data?.message || "Failed to upload story.";
      toast.error(msg);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 select-none">
      <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card overflow-hidden shadow-2xl transition-all">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          {previewUrl ? (
            <button
              type="button"
              onClick={() => {
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setSelectedFile(null);
                setPreviewUrl(null);
              }}
              className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <div className="w-5" />
          )}

          <h3 className="text-sm font-bold text-foreground">
            {previewUrl ? "Story Details" : "Create new story"}
          </h3>

          <button
            type="button"
            onClick={handleClose}
            className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {!previewUrl ? (
            /* STEP 1: Drag & Drop Zone */
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-input rounded-2xl cursor-pointer hover:border-pink-500/50 hover:bg-muted/50 transition-all text-center space-y-4"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#F09433]/15 via-[#DC2743]/15 to-[#BC1888]/15 text-[#DC2743]">
                <CloudUpload className="h-8 w-8 stroke-[1.75]" />
              </div>

              <div className="space-y-1">
                <p className="text-sm font-bold text-foreground">
                  Drag photos and videos here
                </p>
                <p className="text-xs text-muted-foreground">
                  Supports JPEG, PNG, MP4 up to 50MB
                </p>
              </div>

              <button
                type="button"
                className="mt-2 rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-pink-500/25 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                Select from device
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
            </div>
          ) : (
            /* STEP 2: Caption + Preview */
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                {/* Preview on Left */}
                <div className="relative aspect-[9/16] w-full max-h-[280px] rounded-2xl overflow-hidden bg-muted flex items-center justify-center border border-border">
                  {mediaType === "video" ? (
                    <video
                      src={previewUrl}
                      controls
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Image
                      src={previewUrl}
                      alt="Story preview"
                      fill
                      sizes="280px"
                      className="object-contain"
                    />
                  )}
                </div>

                {/* Caption on Right */}
                <div className="flex flex-col justify-between h-full space-y-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="story-caption"
                      className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      Story Caption (Optional)
                    </label>
                    <textarea
                      id="story-caption"
                      rows={4}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Add text or description..."
                      className="w-full rounded-xl border border-input bg-muted p-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                    />
                  </div>

                  <div className="text-[11px] text-muted-foreground">
                    <p>Filename: {selectedFile?.name}</p>
                    <p>
                      Size:{" "}
                      {selectedFile
                        ? (selectedFile.size / (1024 * 1024)).toFixed(2)
                        : 0}{" "}
                      MB
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <GradientButton
                type="button"
                onClick={handleUpload}
                isLoading={isUploading}
                loadingText="Uploading story..."
              >
                Add to Story
              </GradientButton>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
