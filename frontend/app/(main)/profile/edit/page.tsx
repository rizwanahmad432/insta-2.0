"use client";

import React, { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { EditProfileForm } from "@/components/profile/edit-profile-form";
import { AvatarUpload } from "@/components/profile/avatar-upload";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function EditProfilePage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-pink-500" />
      </div>
    );
  }

  return (
    <div className="max-w-[600px] mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="rounded-full hover:bg-muted text-foreground cursor-pointer"
        >
          <ArrowLeft size={20} />
        </Button>
        <h1 className="text-xl font-bold">Edit profile</h1>
      </div>

      {/* Avatar Upload */}
      <div className="flex flex-col items-center gap-3 mb-8 p-6 rounded-2xl bg-card border border-border text-foreground shadow-xs">
        <AvatarUpload />
        <div className="text-center">
          <p className="font-semibold text-sm">{user.username}</p>
          <button
            type="button"
            onClick={() => {
              const fileInput = document.querySelector(
                'input[type="file"]'
              ) as HTMLInputElement;
              fileInput?.click();
            }}
            className="text-sm font-semibold bg-gradient-to-r from-pink-500 via-red-500 to-orange-400 bg-clip-text text-transparent mt-1 cursor-pointer"
          >
            Change profile photo
          </button>
        </div>
      </div>

      <Separator className="mb-8 bg-border" />

      {/* Edit Form */}
      <EditProfileForm />
    </div>
  );
}
