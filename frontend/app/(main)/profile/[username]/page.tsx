"use client";

import React, { useState, useEffect, use } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useProfile } from "@/hooks/use-profile";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileTabs, ProfileTabType } from "@/components/profile/profile-tabs";
import { ProfilePostsGrid } from "@/components/profile/profile-posts-grid";
import { ProfileReelsGrid } from "@/components/profile/profile-reels-grid";
import { ProfileSavedGrid } from "@/components/profile/profile-saved-grid";
import { ProfileSkeleton } from "@/components/profile/profile-skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { UserCheck } from "lucide-react";

export default function UserProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const cleanUsername = decodeURIComponent(username).replace(/^@/, "");

  const currentUser = useAuthStore((state) => state.user);
  const isOwnProfile = currentUser?.username?.toLowerCase() === cleanUsername.toLowerCase();

  const [activeTab, setActiveTab] = useState<ProfileTabType>("posts");

  useEffect(() => {
    setActiveTab("posts");
  }, [cleanUsername]);

  const { data: profile, isLoading, isError, error, refetch } = useProfile(cleanUsername);

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (isError || !profile) {
    return (
      <div className="py-20 max-w-md mx-auto px-4">
        <ErrorState
          message={error?.message || `User @${cleanUsername} not found.`}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[935px] px-8 py-6">
      {/* 1. Header */}
      <ProfileHeader profile={profile} isOwnProfile={isOwnProfile} />

      {/* 2. Tabs */}
      <ProfileTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isOwnProfile={isOwnProfile}
      />

      {/* 3. Tab Grid Content */}
      <div className="min-h-[300px]">
        {activeTab === "posts" && (
          <ProfilePostsGrid userId={profile.id} isOwnProfile={isOwnProfile} />
        )}

        {activeTab === "reels" && (
          <ProfileReelsGrid userId={profile.id} isOwnProfile={isOwnProfile} />
        )}

        {activeTab === "saved" && isOwnProfile && <ProfileSavedGrid />}

        {activeTab === "tagged" && (
          <div className="py-16">
            <EmptyState
              icon={<UserCheck className="w-12 h-12 stroke-[1.5]" />}
              title="Photos and videos of you"
              description="When people tag you in photos and videos, they'll appear here."
            />
          </div>
        )}
      </div>
    </div>
  );
}
