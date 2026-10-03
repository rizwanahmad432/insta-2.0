"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useMessagesStore, MessageItem, EMPTY_MESSAGES } from "@/store/messages.store";
import { getSocket } from "@/lib/socket";
import { useAuthStore } from "@/store/auth.store";

interface MessagesResponse {
  data: MessageItem[];
  total: number;
  page: number;
  limit: number;
}

export const useMessages = (conversationId: string) => {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const currentUser = useAuthStore((state) => state.user);

  const storeMessages = useMessagesStore(
    (state) => state.messages[conversationId] ?? EMPTY_MESSAGES
  );
  const setMessages = useMessagesStore((state) => state.setMessages);
  const addMessage = useMessagesStore((state) => state.addMessage);

  // Fetch history via REST
  const query = useQuery<MessagesResponse, Error>({
    queryKey: ["conversation-messages", conversationId],
    queryFn: async () => {
      const res = await api.get(
        `/messages/conversations/${conversationId}?limit=100`
      );
      return res.data;
    },
    enabled: !!conversationId,
    staleTime: 10000,
  });

  // Sync REST messages into store on fetch
  useEffect(() => {
    if (query.data?.data) {
      // Merge with any real-time messages received
      const restMessages = query.data.data;
      setMessages(conversationId, restMessages);
    }
  }, [query.data, conversationId, setMessages]);

  // Join socket room
  useEffect(() => {
    if (!conversationId || !accessToken) return;
    const socket = getSocket(accessToken);
    if (socket) {
      socket.emit("join_conversation", conversationId);
    }
  }, [conversationId, accessToken]);

  // Send message mutation (WebSocket with REST fallback)
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const socket = getSocket(accessToken || undefined);

      // Create optimistic message
      const optimisticMsg: MessageItem = {
        id: "temp-" + Date.now(),
        conversationId,
        senderId: currentUser?.id || "me",
        content,
        createdAt: new Date().toISOString(),
        isRead: false,
        sender: {
          id: currentUser?.id || "me",
          username: currentUser?.username || "me",
          avatar: currentUser?.avatar,
        },
      };

      addMessage(conversationId, optimisticMsg);

      if (socket && socket.connected) {
        socket.emit("send_message", { conversationId, content });
        return optimisticMsg;
      } else {
        const res = await api.post("/messages", { conversationId, content });
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  return {
    messages: storeMessages.length > 0 ? storeMessages : query.data?.data || EMPTY_MESSAGES,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    sendMessage: sendMessageMutation.mutate,
    isSending: sendMessageMutation.isPending,
  };
};
