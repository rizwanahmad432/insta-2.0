"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Smile,
  Send,
  Image as ImageIcon,
  Heart,
  Camera,
  Mic,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getSocket } from "@/lib/socket";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

interface MessageInputProps {
  conversationId: string;
  onSendMessage: (content: string) => void;
  disabled?: boolean;
}

const FAST_EMOJIS = ["❤️", "😂", "🔥", "👏", "😍", "🙌", "✨", "💯"];

export const MessageInput: React.FC<MessageInputProps> = ({
  conversationId,
  onSendMessage,
  disabled = false,
}) => {
  const [content, setContent] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const accessToken = useAuthStore((state) => state.accessToken);

  // Handle typing indicator via socket
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setContent(val);

    const socket = getSocket(accessToken || undefined);
    if (!socket || !conversationId) return;

    // Emit typing
    socket.emit("typing", conversationId);

    // Clear previous timeout and set 1.5s debounce for stop_typing
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = setTimeout(() => {
      socket.emit("stop_typing", conversationId);
    }, 1500);
  };

  const handleSend = () => {
    if (!content.trim() || disabled) return;

    const socket = getSocket(accessToken || undefined);
    if (socket && conversationId) {
      socket.emit("stop_typing", conversationId);
    }

    onSendMessage(content.trim());
    setContent("");
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickEmoji = (emoji: string) => {
    setContent((prev) => prev + emoji);
  };

  // Clean up typing timeout
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const hasText = content.trim().length > 0;

  return (
    <div className="relative w-full border-t border-border bg-background p-3 sm:px-4 sm:py-3 select-none">
      {/* Quick Emoji Shelf Popover */}
      <AnimatePresence>
        {showEmojiPicker && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-4 mb-2 p-2 bg-card border border-border rounded-2xl shadow-xl flex items-center gap-1.5 z-30"
          >
            {FAST_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleQuickEmoji(emoji)}
                className="text-xl p-1 hover:scale-125 transition-transform cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Bar */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-muted/30 focus-within:border-primary/40 focus-within:bg-muted/50 transition-colors">
        {/* Emoji Button */}
        <button
          type="button"
          onClick={() => setShowEmojiPicker((prev) => !prev)}
          className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          title="Emoji"
        >
          <Smile className="w-5 h-5" />
        </button>

        {/* Text Input */}
        <input
          type="text"
          placeholder="Message..."
          value={content}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none px-1"
        />

        {/* Dynamic Action Buttons */}
        {hasText ? (
          <motion.button
            whileTap={{ scale: 0.85 }}
            type="button"
            onClick={handleSend}
            disabled={disabled}
            className="p-1.5 rounded-full bg-[#0095F6] hover:bg-[#0081d6] text-white transition-transform cursor-pointer"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <button
              type="button"
              className="p-1 hover:text-foreground transition-colors cursor-pointer"
              title="Camera (design only)"
            >
              <Camera className="w-5 h-5" />
            </button>
            <button
              type="button"
              className="p-1 hover:text-foreground transition-colors cursor-pointer"
              title="Gallery (design only)"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onSendMessage("❤️")}
              className="p-1 hover:text-red-500 transition-colors cursor-pointer"
              title="Send Heart"
            >
              <Heart className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
