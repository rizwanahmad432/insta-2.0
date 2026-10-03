"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfileAvatarProps {
  src?: string | null;
  username: string;
  isOwnProfile?: boolean;
  hasStory?: boolean;
  onStoryClick?: () => void;
  onChangePhotoClick?: () => void;
  className?: string;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  src,
  username,
  isOwnProfile = false,
  hasStory = false,
  onStoryClick,
  onChangePhotoClick,
  className,
}) => {
  const [error, setError] = useState(false);

  React.useEffect(() => {
    setError(false);
  }, [src]);

  // Cloudinary or uploaded file returning a PDF/text instead of an image
  const isPdf =
    typeof src === "string" &&
    (src.toLowerCase().includes(".pdf") ||
      src.toLowerCase().includes(".txt") ||
      src.toLowerCase().includes(".doc"));

  const avatarUrl = isPdf || !src ? null : src;
  const showFallback = !avatarUrl || error;

  const handleClick = () => {
    if (isOwnProfile && onChangePhotoClick) {
      onChangePhotoClick();
    } else if (hasStory && onStoryClick) {
      onStoryClick();
    }
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "relative group inline-block rounded-full select-none shrink-0",
        (isOwnProfile || hasStory) && "cursor-pointer",
        className
      )}
    >
      {/* Story Ring Wrapper if story exists */}
      <div
        className={cn(
          "rounded-full p-[3px] transition-transform duration-300",
          hasStory
            ? "bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] shadow-md"
            : "p-0"
        )}
      >
        <div className="relative">
          {showFallback ? (
            <div className="w-[150px] h-[150px] rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-5xl">
                {username?.[0]?.toUpperCase() ?? "U"}
              </span>
            </div>
          ) : (
            <Image
              src={avatarUrl}
              alt={username}
              width={150}
              height={150}
              className="rounded-full object-cover w-[150px] h-[150px]"
              onError={() => setError(true)}
            />
          )}

          {/* Own Profile Hover Camera Overlay */}
          {isOwnProfile && (
            <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-1 text-white z-10 rounded-full">
              <Camera className="w-8 h-8 drop-shadow-md" />
              <span className="text-xs font-bold tracking-tight text-center px-2">
                Change Photo
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
