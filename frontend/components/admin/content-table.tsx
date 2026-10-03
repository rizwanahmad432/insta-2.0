"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { Trash2, Heart, MessageCircle, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useAdminContentPosts, useDeleteAdminContent, AdminContentPost } from "@/hooks/use-admin";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";

export const ContentTable: React.FC = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminContentPosts(page);
  const { mutateAsync: deleteContent, isPending: isDeleting } = useDeleteAdminContent();

  const [postToDelete, setPostToDelete] = useState<AdminContentPost | null>(null);

  const posts = data?.data || [];
  const totalPages = Math.ceil((data?.total || 0) / 12) || 1;

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    try {
      await deleteContent({ type: "post", id: postToDelete.id });
      toast.success("Post removed by administrator.");
      setPostToDelete(null);
    } catch {
      toast.error("Failed to delete post");
    }
  };

  return (
    <>
      <div className="space-y-4 select-none">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-foreground">Content Moderation & Audit</h3>
          <span className="text-xs text-muted-foreground font-semibold">
            Total Posts: {data?.total ?? 0}
          </span>
        </div>

        {/* Content Table Container */}
        <div className="w-full rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-muted/50 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Post Media</th>
                  <th className="py-3 px-4">Author</th>
                  <th className="py-3 px-4">Caption</th>
                  <th className="py-3 px-4">Engagement</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        <span className="text-xs">Loading content...</span>
                      </div>
                    </td>
                  </tr>
                ) : posts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-muted-foreground">
                      No posts found.
                    </td>
                  </tr>
                ) : (
                  posts.map((post) => {
                    const firstImage = post.images?.[0]?.url;
                    let timeAgo = "";
                    try {
                      timeAgo = formatDistanceToNowStrict(new Date(post.createdAt));
                    } catch {}

                    return (
                      <tr key={post.id} className="hover:bg-muted/30 transition-colors">
                        {/* Media Preview */}
                        <td className="py-3 px-4">
                          <Link href={`/p/${post.id}`} className="block relative w-12 h-12 rounded-lg overflow-hidden bg-muted border border-border shrink-0 hover:opacity-85 transition-opacity">
                            {firstImage ? (
                              <Image
                                src={firstImage}
                                alt={post.caption || "Post"}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">
                                No img
                              </div>
                            )}
                          </Link>
                        </td>

                        {/* Author */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              src={post.author?.avatar}
                              username={post.author?.username || "author"}
                              size="xs"
                              className="w-7 h-7"
                            />
                            <div className="flex items-center gap-1 font-semibold text-xs text-foreground">
                              <span>{post.author?.username}</span>
                              {post.author?.isVerifiedBadge && <VerifiedBadge size="sm" />}
                            </div>
                          </div>
                        </td>

                        {/* Caption */}
                        <td className="py-3 px-4 max-w-[200px]">
                          <p className="text-xs text-muted-foreground truncate">
                            {post.caption || "No caption"}
                          </p>
                        </td>

                        {/* Engagement */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Heart className="w-3.5 h-3.5 text-red-500" />
                              <span>{post.likesCount}</span>
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{post.commentsCount}</span>
                            </span>
                          </div>
                        </td>

                        {/* Created At */}
                        <td className="py-3 px-4 text-xs text-muted-foreground">
                          {timeAgo}
                        </td>

                        {/* Action */}
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setPostToDelete(post)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Delete post"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/20 text-xs">
            <span className="text-muted-foreground">
              Page {page} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                <span>Prev</span>
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Content Dialog */}
      <ConfirmDialog
        open={!!postToDelete}
        onOpenChange={(open) => !open && setPostToDelete(null)}
        title="Delete Post?"
        description="Are you sure you want to remove this post from the platform? This action cannot be undone."
        confirmLabel="Delete Post"
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};
