"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Search, Loader2, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useCreateConversation } from "@/hooks/use-conversations";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { toast } from "sonner";

interface NewConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchUserResult {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
}

export const NewConversationModal: React.FC<NewConversationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<SearchUserResult | null>(null);

  const { mutateAsync: createConversation, isPending: isCreating } =
    useCreateConversation();

  const { data: searchResults, isLoading: isSearching } = useQuery<{
    data: SearchUserResult[];
  }>({
    queryKey: ["search-users-for-chat", searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return { data: [] };
      const res = await api.get(`/search/users?q=${encodeURIComponent(searchQuery.trim())}&limit=15`);
      return res.data;
    },
    enabled: searchQuery.trim().length > 0,
    staleTime: 10000,
  });

  const users = searchResults?.data || [];

  const handleStartChat = async (userToChat: SearchUserResult) => {
    try {
      const conv = await createConversation(userToChat.id);
      onClose();
      router.push(`/messages/${conv.id}`);
    } catch {
      toast.error("Failed to start conversation");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-md bg-card text-card-foreground border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="font-semibold text-base">New message</h3>

          <button
            disabled={!selectedUser || isCreating}
            onClick={() => selectedUser && handleStartChat(selectedUser)}
            className="text-sm font-semibold text-[#0095F6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-opacity"
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Chat"}
          </button>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-border bg-muted/20">
          <span className="text-xs font-semibold text-foreground shrink-0">
            To:
          </span>
          <div className="flex-1 flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder="Search people..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto max-h-[380px] p-2 space-y-1">
          {isSearching ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground space-y-1">
              <MessageSquare className="w-8 h-8 stroke-1 text-muted-foreground/50 mb-1" />
              <p className="text-xs font-medium">
                {searchQuery.trim()
                  ? "No accounts found"
                  : "Search for a user to start messaging"}
              </p>
            </div>
          ) : (
            users.map((user) => {
              const isSelected = selectedUser?.id === user.id;

              return (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors ${
                    isSelected ? "bg-muted" : "hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      src={user.avatar}
                      username={user.username}
                      size="md"
                      className="w-11 h-11"
                    />
                    <div className="flex flex-col text-left">
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-xs text-foreground">
                          {user.username}
                        </span>
                        {user.isVerifiedBadge && <VerifiedBadge size="sm" />}
                      </div>
                      {user.fullName && (
                        <span className="text-[11px] text-muted-foreground truncate max-w-[180px]">
                          {user.fullName}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Radio / Selection Check */}
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected
                        ? "border-[#0095F6] bg-[#0095F6]"
                        : "border-muted-foreground/40"
                    }`}
                  >
                    {isSelected && (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
};
