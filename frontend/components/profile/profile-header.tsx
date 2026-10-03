"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Settings, Send } from "lucide-react";
import { UserProfile } from "@/hooks/use-profile";
import { ProfileAvatar } from "./profile-avatar";
import { ProfileStats } from "./profile-stats";
import { ProfileBio } from "./profile-bio";
import { FollowButton } from "./follow-button";
import { ProfileOptionsMenu } from "./profile-options-menu";
import { FollowersModal } from "./followers-modal";
import { FollowingModal } from "./following-modal";
import { AvatarUploadModal } from "./avatar-upload";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Button } from "@/components/ui/button";

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwnProfile: boolean;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  isOwnProfile,
}) => {
  const router = useRouter();
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [showAvatarUpload, setShowAvatarUpload] = useState(false);

  return (
    <>
      <div className="w-full pb-4">
        {/* DESKTOP LAYOUT (Fix 3: flex items-start gap-16 py-8) */}
        <div className="hidden sm:flex items-start gap-16 py-8">
          {/* Avatar — left, fixed size */}
          <div className="flex-shrink-0">
            <ProfileAvatar
              src={profile.avatar}
              username={profile.username}
              isOwnProfile={isOwnProfile}
              hasStory={profile.hasStory}
              onChangePhotoClick={() => setShowAvatarUpload(true)}
            />
          </div>

          {/* Info — right, takes remaining space */}
          <div className="flex flex-col gap-4 flex-1">
            {/* Row 1: username + buttons */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-light text-foreground">
                  {profile.username}
                </h1>
                {profile.isVerifiedBadge && <VerifiedBadge size="md" />}
              </div>

              {isOwnProfile ? (
                <div className="flex items-center gap-2">
                  <Link href="/profile/edit">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-4 rounded-lg font-semibold text-xs border-input hover:bg-muted cursor-pointer"
                    >
                      Edit profile
                    </Button>
                  </Link>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push("/reels")}
                    className="h-8 px-4 rounded-lg font-semibold text-xs border-input hover:bg-muted cursor-pointer"
                  >
                    View archive
                  </Button>

                  <Link href="/settings">
                    <button
                      type="button"
                      className="p-2 rounded-lg text-foreground hover:bg-muted transition-colors cursor-pointer"
                      aria-label="Settings"
                    >
                      <Settings className="w-5 h-5" />
                    </button>
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <FollowButton
                    userId={profile.id}
                    username={profile.username}
                    isPrivate={profile.isPrivate}
                  />

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/messages?userId=${profile.id}`)}
                    className="h-8 px-4 rounded-xl font-semibold text-xs border-input hover:bg-muted flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Message</span>
                  </Button>

                  <ProfileOptionsMenu
                    isOwnProfile={false}
                    username={profile.username}
                  />
                </div>
              )}
            </div>

            {/* Row 2: stats */}
            <div className="flex gap-8 text-sm">
              <span>
                <b className="font-semibold text-foreground">{profile.postsCount || 0}</b>{" "}
                <span className="text-muted-foreground">posts</span>
              </span>
              <button
                type="button"
                onClick={() => setShowFollowers(true)}
                className="cursor-pointer hover:underline text-left"
              >
                <b className="font-semibold text-foreground">{profile.followersCount || 0}</b>{" "}
                <span className="text-muted-foreground">followers</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFollowing(true)}
                className="cursor-pointer hover:underline text-left"
              >
                <b className="font-semibold text-foreground">{profile.followingCount || 0}</b>{" "}
                <span className="text-muted-foreground">following</span>
              </button>
            </div>

            {/* Row 3: bio */}
            <div>
              {profile.fullName && (
                <p className="font-semibold text-foreground text-sm">
                  {profile.fullName}
                </p>
              )}
              {profile.bio && (
                <p className="text-sm text-foreground whitespace-pre-line mt-0.5">
                  {profile.bio}
                </p>
              )}
              {profile.website && (
                <a
                  href={profile.website.startsWith("http") ? profile.website : `https://${profile.website}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-sm text-[#0095F6] hover:underline font-medium block mt-0.5"
                >
                  {profile.website.replace(/^https?:\/\//, "")}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* MOBILE LAYOUT (Hidden on sm+) */}
        <div className="sm:hidden flex flex-col gap-3 py-3">
          {/* Row 1: Avatar (left) + Stats (right) */}
          <div className="flex items-center gap-6 px-1">
            <ProfileAvatar
              src={profile.avatar}
              username={profile.username}
              isOwnProfile={isOwnProfile}
              hasStory={profile.hasStory}
              onChangePhotoClick={() => setShowAvatarUpload(true)}
            />

            <div className="flex-1">
              <ProfileStats
                postsCount={profile.postsCount || 0}
                followersCount={profile.followersCount || 0}
                followingCount={profile.followingCount || 0}
                onFollowersClick={() => setShowFollowers(true)}
                onFollowingClick={() => setShowFollowing(true)}
                isMobileLayout
              />
            </div>
          </div>

          {/* Row 2: Name + Bio + Website */}
          <div className="px-1 pt-1">
            <div className="flex items-center gap-1.5 pb-1">
              <span className="font-bold text-sm text-foreground">
                {profile.username}
              </span>
              {profile.isVerifiedBadge && <VerifiedBadge size="sm" />}
            </div>

            <ProfileBio
              fullName={profile.fullName}
              bio={profile.bio}
              website={profile.website}
              isPrivate={profile.isPrivate}
              isOwnProfile={isOwnProfile}
            />
          </div>

          {/* Row 3: Full Width Action Buttons */}
          <div className="pt-2 px-1 flex gap-2">
            {isOwnProfile ? (
              <>
                <Link href="/profile/edit" className="flex-1">
                  <Button
                    variant="outline"
                    className="w-full h-9 rounded-xl font-semibold text-xs border-input hover:bg-muted text-foreground"
                  >
                    Edit profile
                  </Button>
                </Link>
                <Link href="/settings" className="flex-1">
                  <Button
                    variant="outline"
                    className="w-full h-9 rounded-xl font-semibold text-xs border-input hover:bg-muted text-foreground"
                  >
                    Settings
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <div className="flex-1">
                  <FollowButton
                    userId={profile.id}
                    username={profile.username}
                    isPrivate={profile.isPrivate}
                    className="w-full h-9 rounded-xl"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => router.push(`/messages?userId=${profile.id}`)}
                  className="flex-1 h-9 rounded-xl font-semibold text-xs border-input hover:bg-muted text-foreground"
                >
                  Message
                </Button>
                <ProfileOptionsMenu
                  isOwnProfile={false}
                  username={profile.username}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <FollowersModal
        isOpen={showFollowers}
        onClose={() => setShowFollowers(false)}
        userId={profile.id}
        isOwnProfile={isOwnProfile}
      />

      <FollowingModal
        isOpen={showFollowing}
        onClose={() => setShowFollowing(false)}
        userId={profile.id}
        isOwnProfile={isOwnProfile}
      />

      <AvatarUploadModal
        isOpen={showAvatarUpload}
        onClose={() => setShowAvatarUpload(false)}
        hasCurrentAvatar={!!profile.avatar}
      />
    </>
  );
};
