import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface ConversationParticipantUser {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
}

export interface ConversationItemData {
  id: string;
  lastMessage?: string | null;
  lastMessageAt?: string | null;
  otherUser?: ConversationParticipantUser | null;
  unreadCount: number;
}

export const useConversations = () => {
  return useQuery<ConversationItemData[], Error>({
    queryKey: ["conversations"],
    queryFn: async () => {
      const res = await api.get("/messages/conversations");
      return res.data;
    },
    refetchInterval: 30000,
    staleTime: 15000,
  });
};

export const useCreateConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (participantId: string) => {
      const res = await api.post("/messages/conversations", { participantId });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};
