"use client";

import React from "react";
import { format } from "date-fns";
import { CheckCheck } from "lucide-react";
import { motion } from "framer-motion";
import { MessageItem } from "@/store/messages.store";
import { UserAvatar } from "@/components/shared/user-avatar";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: MessageItem;
  isOwn: boolean;
  showAvatar?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  showAvatar = true,
}) => {
  let formattedTime = "";
  try {
    formattedTime = format(new Date(message.createdAt), "h:mm a");
  } catch {}

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, x: isOwn ? 12 : -12 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("flex items-end gap-2 my-1", isOwn ? "justify-end" : "justify-start")}
    >
      {/* Other user avatar (if not own message) */}
      {!isOwn && (
        <div className="w-7 h-7 shrink-0 mb-1">
          {showAvatar ? (
            <UserAvatar
              src={message.sender?.avatar}
              username={message.sender?.username || "user"}
              size="xs"
              className="w-7 h-7"
            />
          ) : (
            <div className="w-7 h-7" />
          )}
        </div>
      )}

      {/* Bubble Container */}
      <div className={cn("flex flex-col max-w-[75%] sm:max-w-[65%]", isOwn ? "items-end" : "items-start")}>
        <div
          className={cn(
            "px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words select-text",
            isOwn
              ? "bg-gradient-to-r from-violet-600 via-[#8a3ab9] to-[#e95950] text-white rounded-3xl rounded-br-xs shadow-xs"
              : "bg-muted text-foreground rounded-3xl rounded-bl-xs border border-border/40"
          )}
        >
          {message.content}
        </div>

        {/* Timestamp & Read Status */}
        <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-muted-foreground/80">
          <span>{formattedTime}</span>
          {isOwn && (
            <CheckCheck className="w-3 h-3 text-muted-foreground/90 inline-block -mt-0.5" />
          )}
        </div>
      </div>
    </motion.div>
  );
};
