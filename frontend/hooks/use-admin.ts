import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

export interface AdminDashboardData {
  totalUsers: number;
  newUsersToday: number;
  totalPosts: number;
  totalReels: number;
  totalReports: number;
  pendingReports: number;
  bannedUsers: number;
  totalStories: number;
}

export interface AdminUserData {
  id: string;
  email: string;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  role: "ADMIN" | "USER";
  isVerified: boolean;
  isBanned: boolean;
  isVerifiedBadge?: boolean;
  followersCount: number;
  postsCount: number;
  createdAt: string;
}

export interface AdminUsersResponse {
  data: AdminUserData[];
  total: number;
  page: number;
  limit: number;
}

export interface AdminReportData {
  id: string;
  reporterId: string;
  targetType: "POST" | "REEL" | "COMMENT" | "USER" | "STORY";
  targetId: string;
  reason: string;
  description?: string | null;
  status: "PENDING" | "REVIEWED" | "DISMISSED" | "ACTION_TAKEN";
  reviewedById?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  reporter: {
    id: string;
    username: string;
    avatar?: string | null;
  };
}

export interface AdminReportsResponse {
  data: AdminReportData[];
  total: number;
  page: number;
  limit: number;
}

export interface AdminContentPost {
  id: string;
  authorId: string;
  caption?: string | null;
  location?: string | null;
  createdAt: string;
  isArchived: boolean;
  likesCount: number;
  commentsCount: number;
  author: {
    id: string;
    username: string;
    avatar?: string | null;
    isVerifiedBadge?: boolean;
  };
  images: {
    id: string;
    url: string;
  }[];
}

export interface AdminContentPostsResponse {
  data: AdminContentPost[];
  total: number;
  page: number;
  limit: number;
}

export const useAdminDashboard = () => {
  return useQuery<AdminDashboardData, Error>({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const res = await api.get("/admin/dashboard");
      return res.data;
    },
    staleTime: 30000,
  });
};

export const useAdminUsers = (search: string = "", page: number = 1) => {
  return useQuery<AdminUsersResponse, Error>({
    queryKey: ["admin-users", search, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.append("search", search.trim());
      params.append("page", String(page));
      params.append("limit", "15");
      const res = await api.get(`/admin/users?${params.toString()}`);
      return res.data;
    },
    staleTime: 15000,
  });
};

export const useAdminReports = (status?: string, page: number = 1) => {
  return useQuery<AdminReportsResponse, Error>({
    queryKey: ["admin-reports", status, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status && status !== "ALL") params.append("status", status);
      params.append("page", String(page));
      params.append("limit", "15");
      const res = await api.get(`/admin/reports?${params.toString()}`);
      return res.data;
    },
    staleTime: 15000,
  });
};

export const useAdminContentPosts = (page: number = 1) => {
  return useQuery<AdminContentPostsResponse, Error>({
    queryKey: ["admin-content-posts", page],
    queryFn: async () => {
      const res = await api.get(`/admin/content/posts?page=${page}&limit=12`);
      return res.data;
    },
    staleTime: 15000,
  });
};

export const useBanUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, isBanned }: { userId: string; isBanned: boolean }) => {
      const res = await api.patch(`/admin/users/${userId}/ban`, { isBanned });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
};

export const useVerifyBadge = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      isVerifiedBadge,
    }: {
      userId: string;
      isVerifiedBadge: boolean;
    }) => {
      const res = await api.patch(`/admin/users/${userId}/verify`, { isVerifiedBadge });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: "ADMIN" | "USER" }) => {
      const res = await api.patch(`/admin/users/${userId}/role`, { role });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      const res = await api.delete(`/admin/users/${userId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
};

export const useReviewReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      reportId,
      takeAction,
      status,
    }: {
      reportId: string;
      takeAction?: boolean;
      status?: string;
    }) => {
      const res = await api.patch(`/admin/reports/${reportId}/review`, {
        takeAction,
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
};

export const useDeleteAdminContent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ type, id }: { type: string; id: string }) => {
      const res = await api.delete(`/admin/content/${type}/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-content-posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
};
