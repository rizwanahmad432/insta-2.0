import { create } from "zustand";

export interface MessageSender {
  id: string;
  username: string;
  avatar?: string | null;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  isRead?: boolean;
  sender?: MessageSender;
}

export const EMPTY_MESSAGES: MessageItem[] = [];
export const EMPTY_TYPING_USERS: string[] = [];

export interface MessagesState {
  activeConversationId: string | null;
  messages: Record<string, MessageItem[]>;
  typingUsers: Record<string, string[]>;
  setActiveConversation: (id: string | null) => void;
  setMessages: (convId: string, msgs: MessageItem[]) => void;
  addMessage: (convId: string, msg: MessageItem) => void;
  setTyping: (convId: string, userId: string) => void;
  clearTyping: (convId: string, userId: string) => void;
  clearAll: () => void;
}

export const useMessagesStore = create<MessagesState>((set) => ({
  activeConversationId: null,
  messages: {},
  typingUsers: {},

  setActiveConversation: (id) => set({ activeConversationId: id }),

  setMessages: (convId, msgs) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [convId]: msgs,
      },
    })),

  addMessage: (convId, msg) =>
    set((state) => {
      const existing = state.messages[convId] || [];
      // Prevent duplicate messages
      if (existing.some((m) => m.id === msg.id)) {
        return state;
      }
      return {
        messages: {
          ...state.messages,
          [convId]: [...existing, msg],
        },
      };
    }),

  setTyping: (convId, userId) =>
    set((state) => {
      const current = state.typingUsers[convId] || [];
      if (current.includes(userId)) return state;
      return {
        typingUsers: {
          ...state.typingUsers,
          [convId]: [...current, userId],
        },
      };
    }),

  clearTyping: (convId, userId) =>
    set((state) => {
      const current = state.typingUsers[convId] || [];
      return {
        typingUsers: {
          ...state.typingUsers,
          [convId]: current.filter((id) => id !== userId),
        },
      };
    }),

  clearAll: () =>
    set({
      activeConversationId: null,
      messages: {},
      typingUsers: {},
    }),
}));
