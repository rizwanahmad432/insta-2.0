"use client";

import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  Video,
  Info,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useMessages } from "@/hooks/use-messages";
import { useConversations } from "@/hooks/use-conversations";
import { useMessagesStore, EMPTY_TYPING_USERS } from "@/store/messages.store";
import { useAuthStore } from "@/store/auth.store";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";
import { TypingIndicator } from "./typing-indicator";

interface ChatWindowProps {
  conversationId: string;
  onBack?: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversationId,
  onBack,
}) => {
  const router = useRouter();
  const currentUser = useAuthStore((state) => state.user);

  const { messages, isLoading, sendMessage, isSending } =
    useMessages(conversationId);
  const { data: conversations } = useConversations();

  const activeConversation = conversations?.find((c) => c.id === conversationId);
  const otherUser = activeConversation?.otherUser;

  const typingUsers = useMessagesStore(
    (state) => state.typingUsers[conversationId] ?? EMPTY_TYPING_USERS
  );
  const setActiveConversation = useMessagesStore(
    (state) => state.setActiveConversation
  );

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const isAtBottomRef = useRef(true);

  // Mark active conversation in store
  useEffect(() => {
    setActiveConversation(conversationId);
    return () => {
      setActiveConversation(null);
    };
  }, [conversationId, setActiveConversation]);

  // Handle scroll detection
  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const offset = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = offset < 60;
    isAtBottomRef.current = atBottom;
    setShowScrollBottom(!atBottom);
  };

  // Auto-scroll to bottom on new messages if already at bottom
  useEffect(() => {
    if (isAtBottomRef.current && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [messages, typingUsers]);

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
      isAtBottomRef.current = true;
      setShowScrollBottom(false);
    }
  };

  // Format date dividers
  const formatDateDivider = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "MMM d, yyyy");
  };

  return (
    <div className="flex flex-col h-full w-full bg-background relative overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background/80 backdrop-blur-md z-20 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {/* Back button on mobile */}
          <button
            onClick={() => {
              if (onBack) onBack();
              else router.push("/messages");
            }}
            className="md:hidden p-1 -ml-1 text-foreground/80 hover:text-foreground transition-colors cursor-pointer"
            aria-label="Back to messages"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* User Avatar + Username */}
          <Link
            href={`/profile/${otherUser?.username || ""}`}
            className="flex items-center gap-2.5 hover:opacity-85 transition-opacity min-w-0"
          >
            <div className="relative">
              <UserAvatar
                src={otherUser?.avatar}
                username={otherUser?.username || "user"}
                size="sm"
                className="w-9 h-9"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-sm truncate text-foreground">
                  {otherUser?.username || "User"}
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground leading-none">
                Active now
              </span>
            </div>
          </Link>
        </div>

        {/* Header Action Icons (Design only) */}
        <div className="flex items-center gap-1 sm:gap-2 text-foreground/80">
          <button
            type="button"
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Start Audio Call (design only)"
          >
            <Phone className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Start Video Call (design only)"
          >
            <Video className="w-5 h-5" />
          </button>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Chat Information (design only)"
          >
            <Info className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-2"
      >
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-xs">Loading conversation...</span>
          </div>
        ) : messages.length === 0 ? (
          /* Empty Chat Conversation Banner */
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
            <UserAvatar
              src={otherUser?.avatar}
              username={otherUser?.username || "user"}
              size="xl"
              className="w-20 h-20 shadow-md"
            />
            <div className="space-y-1">
              <h3 className="font-bold text-base text-foreground">
                {otherUser?.username || "Instagram User"}
              </h3>
              {otherUser?.fullName && (
                <p className="text-xs text-muted-foreground">
                  {otherUser.fullName}
                </p>
              )}
              <p className="text-xs text-muted-foreground pt-1">
                You are connected on Instagram
              </p>
            </div>

            <Link
              href={`/profile/${otherUser?.username || ""}`}
              className="mt-2 px-4 py-1.5 rounded-xl border border-border text-xs font-semibold hover:bg-muted transition-colors cursor-pointer"
            >
              View Profile
            </Link>
          </div>
        ) : (
          /* Messages Stream with Date Dividers */
          messages.map((message, index) => {
            const isOwn = message.senderId === currentUser?.id;

            // Date divider check
            const currentDate = new Date(message.createdAt).toDateString();
            const prevDate =
              index > 0
                ? new Date(messages[index - 1].createdAt).toDateString()
                : null;
            const showDateDivider = currentDate !== prevDate;

            // Cluster avatar check: show avatar on last message from other user in the group
            const nextMessage = messages[index + 1];
            const isLastInCluster =
              !nextMessage || nextMessage.senderId !== message.senderId;

            return (
              <React.Fragment key={message.id}>
                {showDateDivider && (
                  <div className="flex justify-center my-4">
                    <span className="px-3 py-1 rounded-full bg-muted/60 text-[11px] font-medium text-muted-foreground border border-border/40 select-none">
                      {formatDateDivider(message.createdAt)}
                    </span>
                  </div>
                )}

                <MessageBubble
                  message={message}
                  isOwn={isOwn}
                  showAvatar={isLastInCluster}
                />
              </React.Fragment>
            );
          })
        )}

        {/* Live Typing Indicator */}
        <AnimatePresence>
          {typingUsers.length > 0 && (
            <TypingIndicator username={otherUser?.username || "User"} />
          )}
        </AnimatePresence>
      </div>

      {/* Floating Scroll to Bottom Button */}
      <AnimatePresence>
        {showScrollBottom && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToBottom}
            className="absolute bottom-20 right-5 p-2.5 rounded-full bg-card border border-border shadow-xl text-foreground hover:bg-muted transition-all cursor-pointer z-30"
            aria-label="Scroll to bottom"
          >
            <ChevronDown className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bottom Message Input Bar */}
      <MessageInput
        conversationId={conversationId}
        onSendMessage={sendMessage}
        disabled={isSending}
      />
    </div>
  );
};
