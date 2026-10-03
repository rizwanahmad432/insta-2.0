import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

export type NotificationType =
  | "LIKE_POST"
  | "LIKE_REEL"
  | "LIKE_COMMENT"
  | "COMMENT_POST"
  | "COMMENT_REEL"
  | "REPLY_COMMENT"
  | "FOLLOW"
  | "FOLLOW_REQUEST"
  | "FOLLOW_ACCEPT"
  | "MENTION_POST";

export interface NotificationSender {
  id: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  isVerifiedBadge?: boolean;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  senderId: string;
  type: NotificationType;
  postId?: string | null;
  reelId?: string | null;
  commentId?: string | null;
  storyId?: string | null;
  isRead: boolean;
  createdAt: string;
  sender: NotificationSender;
}

export interface NotificationsResponse {
  data: NotificationItem[];
  total: number;
  page: number;
  limit: number;
  unreadCount: number;
}

export const useNotifications = () => {
  return useQuery<NotificationsResponse, Error>({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await api.get("/notifications?page=1&limit=50");
      return res.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};

export const useUnreadNotificationsCount = () => {
  return useQuery<{ count: number; unreadCount: number }>({
    queryKey: ["notifications-unread-count"],
    queryFn: async () => {
      const res = await api.get("/notifications/unread-count");
      const unread = res.data?.unreadCount ?? res.data?.count ?? 0;
      return { count: unread, unreadCount: unread };
    },
    refetchInterval: 15000,
    staleTime: 0,
  });
};

export const useMarkAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ["notifications"] });
      await queryClient.cancelQueries({ queryKey: ["notifications-unread-count"] });

      const prev = queryClient.getQueryData<NotificationsResponse>(["notifications"]);
      if (prev) {
        queryClient.setQueryData<NotificationsResponse>(["notifications"], {
          ...prev,
          data: prev.data.map((item) =>
            item.id === id ? { ...item, isRead: true } : item
          ),
          unreadCount: Math.max(0, prev.unreadCount - 1),
        });
      }

      queryClient.setQueryData<{ count: number; unreadCount: number }>(
        ["notifications-unread-count"],
        (old) => {
          const c = Math.max(0, (old?.count || 1) - 1);
          return { count: c, unreadCount: c };
        }
      );

      return { prev };
    },
    onError: (_err, _id, context) => {
      if (context?.prev) {
        queryClient.setQueryData(["notifications"], context.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
    },
  });
};

export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.patch("/notifications/read-all");
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["notifications"] });
      await queryClient.cancelQueries({ queryKey: ["notifications-unread-count"] });

      const prev = queryClient.getQueryData<NotificationsResponse>(["notifications"]);
      if (prev) {
        queryClient.setQueryData<NotificationsResponse>(["notifications"], {
          ...prev,
          data: prev.data.map((item) => ({ ...item, isRead: true })),
          unreadCount: 0,
        });
      }

      queryClient.setQueryData<{ count: number; unreadCount: number }>(
        ["notifications-unread-count"],
        { count: 0, unreadCount: 0 }
      );

      return { prev };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) {
        queryClient.setQueryData(["notifications"], context.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
    },
  });
};
