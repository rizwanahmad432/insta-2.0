"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { useAuthStore } from "@/store/auth.store";
import { useMessagesStore, MessageItem } from "@/store/messages.store";

export const useSocket = () => {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);

  const activeConversationId = useMessagesStore(
    (state) => state.activeConversationId
  );
  const addMessage = useMessagesStore((state) => state.addMessage);
  const setTyping = useMessagesStore((state) => state.setTyping);
  const clearTyping = useMessagesStore((state) => state.clearTyping);

  const activeConvRef = useRef<string | null>(activeConversationId);
  useEffect(() => {
    activeConvRef.current = activeConversationId;
  }, [activeConversationId]);

  useEffect(() => {
    if (!accessToken) {
      disconnectSocket();
      return;
    }

    const socket = getSocket(accessToken);
    if (!socket) return;

    const handleNewMessage = (message: MessageItem) => {
      addMessage(message.conversationId, message);
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };

    const handleUserTyping = (data: { userId: string }) => {
      if (activeConvRef.current && data.userId !== user?.id) {
        setTyping(activeConvRef.current, data.userId);
      }
    };

    const handleUserStopTyping = (data: { userId: string }) => {
      if (activeConvRef.current) {
        clearTyping(activeConvRef.current, data.userId);
      }
    };

    socket.on("new_message", handleNewMessage);
    socket.on("user_typing", handleUserTyping);
    socket.on("user_stop_typing", handleUserStopTyping);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("user_typing", handleUserTyping);
      socket.off("user_stop_typing", handleUserStopTyping);
    };
  }, [accessToken, user?.id, addMessage, setTyping, clearTyping, queryClient]);

  return { getSocketInstance: () => getSocket(accessToken || undefined) };
};
