"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Camera, ImageIcon, Heart, MessageCircle } from "lucide-react";
import { useProfilePosts } from "@/hooks/use-profile-posts";
import { ExplorePost } from "@/hooks/use-explore";
import { PostModal } from "@/components/post/post-modal";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";

interface ProfilePostTileProps {
  post: ExplorePost;
  onClick: () => void;
}

const ProfilePostTile: React.FC<ProfilePostTileProps> = ({ post, onClick }) => {
  const rawUrl =
    post.images?.[0]?.url ||
    (post as unknown as { imageUrl?: string }).imageUrl ||
    null;
  const [hasError, setHasError] = useState(false);

  const isInvalid =
    !rawUrl ||
    typeof rawUrl !== "string" ||
    rawUrl.toLowerCase().includes(".pdf") ||
    rawUrl.toLowerCase().includes(".txt");

  const imageUrl = hasError || isInvalid ? null : rawUrl;

  const likesCount =
    post.likesCount ??
    (post as unknown as { _count?: { likes?: number } })._count?.likes ??
    0;
  const commentsCount =
    post.commentsCount ??
    (post as unknown as { _count?: { comments?: number } })._count?.comments ??
    0;

  return (
    <div
      onClick={onClick}
      className="relative aspect-square overflow-hidden group cursor-pointer bg-muted select-none"
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={post.caption || "post"}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          unoptimized={false}
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="w-full h-full bg-muted flex items-center justify-center">
          <ImageIcon size={32} className="text-muted-foreground" />
        </div>
      )}

      {/* Hover Overlay with Likes and Comments */}
      <div className="absolute inset-0 z-10 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-6 text-white font-bold text-sm">
        <div className="flex items-center gap-1.5">
          <Heart className="w-5 h-5 fill-white" />
          <span>{likesCount.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MessageCircle className="w-5 h-5 fill-white" />
          <span>{commentsCount.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

interface ProfilePostsGridProps {
  userId?: string | null;
  isOwnProfile: boolean;
}

export const ProfilePostsGrid: React.FC<ProfilePostsGridProps> = ({
  userId,
  isOwnProfile,
}) => {
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useProfilePosts(userId);

  const [selectedPost, setSelectedPost] = useState<ExplorePost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold: 0.1, rootMargin: "300px" }
    );

    const currentRef = sentinelRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const posts: ExplorePost[] =
    data?.pages.flatMap((page) => {
      if (Array.isArray(page)) return page;
      if (Array.isArray(page?.data)) return page.data;
      return [];
    }) || [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 py-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square w-full bg-muted animate-pulse rounded-xs"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-12">
        <ErrorState
          message={error?.message || "Failed to load posts."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="py-16">
        <EmptyState
          icon={<Camera className="w-12 h-12 stroke-[1.5]" />}
          title={isOwnProfile ? "Share Photos" : "No Posts Yet"}
          description={
            isOwnProfile
              ? "When you share photos, they will appear on your profile."
              : "This user hasn't posted any photos or videos yet."
          }
          action={
            isOwnProfile ? (
              <Button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("open-create-post"));
                }}
                className="h-10 px-5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] text-white shadow-md shadow-pink-500/20 cursor-pointer"
              >
                Share your first photo
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-1 md:gap-1.5 pt-1 pb-10">
        {posts.map((post) => (
          <div key={post.id} className="aspect-square w-full">
            <ProfilePostTile
              post={post}
              onClick={() => {
                setSelectedPost(post);
                setIsModalOpen(true);
              }}
            />
          </div>
        ))}
      </div>

      {/* Infinite Scroll Sentinel */}
      <div ref={sentinelRef} className="py-6 flex justify-center">
        {isFetchingNextPage && (
          <div className="grid grid-cols-3 gap-1 md:gap-1.5 w-full">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square w-full bg-muted animate-pulse rounded-xs"
              />
            ))}
          </div>
        )}
      </div>

      <PostModal
        post={selectedPost}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPost(null);
        }}
        onPostDeleted={() => {
          refetch();
        }}
      />
    </>
  );
};
