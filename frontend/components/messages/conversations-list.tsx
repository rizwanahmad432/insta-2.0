"use client";

import React, { useState } from "react";
import { SquarePen, Search, MessageSquarePlus, Loader2 } from "lucide-react";
import { useConversations } from "@/hooks/use-conversations";
import { ConversationItem } from "./conversation-item";
import { NewConversationModal } from "./new-conversation-modal";
import { useAuthStore } from "@/store/auth.store";

interface ConversationsListProps {
  activeConversationId?: string;
  onSelectConversation?: (id: string) => void;
}

export const ConversationsList: React.FC<ConversationsListProps> = ({
  activeConversationId,
  onSelectConversation,
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const { data: conversations, isLoading } = useConversations();

  const [searchFilter, setSearchFilter] = useState("");
  const [showNewChatModal, setShowNewChatModal] = useState(false);

  const filteredConversations = (conversations || []).filter((c) => {
    if (!searchFilter.trim()) return true;
    const query = searchFilter.toLowerCase();
    const otherUsername = c.otherUser?.username?.toLowerCase() || "";
    const otherName = c.otherUser?.fullName?.toLowerCase() || "";
    const lastMsg = c.lastMessage?.toLowerCase() || "";
    return (
      otherUsername.includes(query) ||
      otherName.includes(query) ||
      lastMsg.includes(query)
    );
  });

  return (
    <>
      <div className="flex flex-col h-full w-full bg-background select-none">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-foreground tracking-tight">
              {currentUser?.username || "Direct"}
            </span>
          </div>

          <button
            onClick={() => setShowNewChatModal(true)}
            className="p-2 rounded-full hover:bg-muted text-foreground/80 hover:text-foreground transition-colors cursor-pointer"
            aria-label="New Message"
            title="New message"
          >
            <SquarePen className="w-5 h-5" />
          </button>
        </div>

        {/* Section Title */}
        <div className="px-5 pb-2">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Messages
          </h2>
        </div>

        {/* Search Bar */}
        <div className="px-4 pb-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted/50 border border-border/50 text-muted-foreground focus-within:border-primary/50 focus-within:text-foreground transition-colors">
            <Search className="w-4 h-4 shrink-0" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        </div>

        {/* Conversations Scroll List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <span className="text-xs">Loading chats...</span>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center text-muted-foreground space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground/80">
                <MessageSquarePlus className="w-6 h-6 stroke-[1.5]" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {searchFilter ? "No chats found" : "No messages yet"}
                </p>
                <p className="text-xs max-w-[220px]">
                  {searchFilter
                    ? "Try searching for another user or message"
                    : "Send private photos and messages to a friend"}
                </p>
              </div>

              {!searchFilter && (
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="mt-1 px-4 py-1.5 rounded-xl bg-[#0095F6] text-white font-semibold text-xs hover:bg-[#0081d6] transition-colors cursor-pointer"
                >
                  Send Message
                </button>
              )}
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                isActive={conv.id === activeConversationId}
                onClick={() => onSelectConversation?.(conv.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* New Conversation Search Modal */}
      <NewConversationModal
        isOpen={showNewChatModal}
        onClose={() => setShowNewChatModal(false)}
      />
    </>
  );
};
