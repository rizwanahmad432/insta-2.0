"use client";

import React from "react";
import Link from "next/link";
import { Link as LinkIcon, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfileBioProps {
  fullName?: string | null;
  bio?: string | null;
  website?: string | null;
  isPrivate?: boolean;
  isOwnProfile?: boolean;
  className?: string;
}

export const ProfileBio: React.FC<ProfileBioProps> = ({
  fullName,
  bio,
  website,
  isPrivate = false,
  isOwnProfile = false,
  className,
}) => {
  // Format bio text with hashtag links
  const renderFormattedBio = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_]+|@[a-zA-Z0-9_]+)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("#")) {
        const tag = part.slice(1);
        return (
          <Link
            key={idx}
            href={`/hashtag/${tag}`}
            className="text-blue-500 hover:underline font-medium"
          >
            {part}
          </Link>
        );
      }
      if (part.startsWith("@")) {
        const username = part.slice(1);
        return (
          <Link
            key={idx}
            href={`/profile/${username}`}
            className="text-blue-500 hover:underline font-medium"
          >
            {part}
          </Link>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const formattedWebsite = website
    ? website.startsWith("http")
      ? website
      : `https://${website}`
    : null;

  const displayWebsite = website
    ? website.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : null;

  return (
    <div className={cn("space-y-1 text-sm leading-relaxed", className)}>
      {/* Full Name */}
      {fullName && (
        <p className="font-bold text-foreground tracking-tight">{fullName}</p>
      )}

      {/* Bio Text */}
      {bio && (
        <p className="text-foreground whitespace-pre-line leading-normal">
          {renderFormattedBio(bio)}
        </p>
      )}

      {/* External Website Link */}
      {formattedWebsite && displayWebsite && (
        <div className="pt-0.5">
          <a
            href={formattedWebsite}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-blue-500 hover:text-blue-600 hover:underline max-w-full"
          >
            <LinkIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{displayWebsite}</span>
          </a>
        </div>
      )}

      {/* Private Account Pill */}
      {isPrivate && !isOwnProfile && (
        <div className="pt-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted text-xs font-semibold text-muted-foreground">
            <Lock className="w-3 h-3" />
            Private account
          </span>
        </div>
      )}
    </div>
  );
};
