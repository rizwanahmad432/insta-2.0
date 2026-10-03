"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { X, Search, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { FollowButton } from "./follow-button";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface FollowerUser {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
  isPrivate?: boolean;
}

interface FollowersModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  isOwnProfile: boolean;
}

export const FollowersModal: React.FC<FollowersModalProps> = ({
  isOpen,
  onClose,
  userId,
  isOwnProfile,
}) => {
  const queryClient = useQueryClient();
  const [filterQuery, setFilterQuery] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["followers", userId],
    queryFn: async () => {
      const res = await api.get(`/users/${userId}/followers?page=1&limit=50`);
      return res.data as { data: FollowerUser[] };
    },
    enabled: isOpen && !!userId,
  });

  const removeMutation = useMutation({
    mutationFn: async (followerUserId: string) => {
      await api.delete(`/follow/remove/${followerUserId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["followers", userId] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Follower removed");
    },
    onError: () => {
      toast.error("Failed to remove follower");
    },
  });

  const followers: FollowerUser[] = data?.data || [];

  const filteredFollowers = useMemo(() => {
    if (!filterQuery.trim()) return followers;
    const q = filterQuery.toLowerCase();
    return followers.filter(
      (f) =>
        f.username.toLowerCase().includes(q) ||
        (f.fullName && f.fullName.toLowerCase().includes(q))
    );
  }, [followers, filterQuery]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative z-10 w-full max-w-sm sm:max-w-md h-[520px] max-h-[80vh] rounded-2xl bg-card border border-border shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 flex items-center justify-between border-b border-border">
            <div className="w-6" />
            <h2 className="text-sm font-bold text-foreground">Followers</h2>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Input */}
          <div className="p-3 border-b border-border">
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Search followers..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-muted border border-input text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-2 animate-pulse">
                  <div className="w-11 h-11 rounded-full bg-muted" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-24 bg-muted rounded" />
                    <div className="h-3 w-32 bg-muted rounded" />
                  </div>
                </div>
              ))
            ) : filteredFollowers.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground space-y-2">
                <Users className="w-10 h-10 stroke-[1.5] mx-auto text-muted-foreground" />
                <p className="text-sm font-semibold">No followers found</p>
              </div>
            ) : (
              filteredFollowers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-muted transition-colors"
                >
                  <Link
                    href={`/profile/${user.username}`}
                    onClick={onClose}
                    className="flex items-center gap-3 min-w-0 flex-1"
                  >
                    <UserAvatar
                      src={user.avatar}
                      username={user.username}
                      size="sm"
                      className="w-11 h-11"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-sm text-foreground truncate">
                          {user.username}
                        </span>
                        {user.isVerifiedBadge && <VerifiedBadge size="sm" />}
                      </div>
                      {user.fullName && (
                        <p className="text-xs text-muted-foreground truncate">
                          {user.fullName}
                        </p>
                      )}
                    </div>
                  </Link>

                  {/* Actions */}
                  {isOwnProfile ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={removeMutation.isPending}
                      onClick={() => removeMutation.mutate(user.id)}
                      className="h-8 px-3 text-xs font-semibold rounded-xl border-input hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30"
                    >
                      Remove
                    </Button>
                  ) : (
                    <FollowButton userId={user.id} username={user.username} isPrivate={user.isPrivate} />
                  )}
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
