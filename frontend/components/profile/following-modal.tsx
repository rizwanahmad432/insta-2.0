"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { X, Search, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { FollowButton } from "./follow-button";

interface FollowingUser {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
  isPrivate?: boolean;
}

interface FollowingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  isOwnProfile: boolean;
}

export const FollowingModal: React.FC<FollowingModalProps> = ({
  isOpen,
  onClose,
  userId,
}) => {
  const [filterQuery, setFilterQuery] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["following", userId],
    queryFn: async () => {
      const res = await api.get(`/users/${userId}/following?page=1&limit=50`);
      return res.data as { data: FollowingUser[] };
    },
    enabled: isOpen && !!userId,
  });

  const followingList: FollowingUser[] = data?.data || [];

  const filteredFollowing = useMemo(() => {
    if (!filterQuery.trim()) return followingList;
    const q = filterQuery.toLowerCase();
    return followingList.filter(
      (f) =>
        f.username.toLowerCase().includes(q) ||
        (f.fullName && f.fullName.toLowerCase().includes(q))
    );
  }, [followingList, filterQuery]);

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
            <h2 className="text-sm font-bold text-foreground">Following</h2>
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
                placeholder="Search following..."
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
            ) : filteredFollowing.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground space-y-2">
                <Users className="w-10 h-10 stroke-[1.5] mx-auto text-muted-foreground" />
                <p className="text-sm font-semibold">Not following anyone yet</p>
              </div>
            ) : (
              filteredFollowing.map((user) => (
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

                  <FollowButton
                    userId={user.id}
                    username={user.username}
                    isPrivate={user.isPrivate}
                  />
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
