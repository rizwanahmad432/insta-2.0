import api from "./axios";
import { useAuthStore } from "@/store/auth.store";

function syncAuthCookie(token: string | null | undefined) {
  if (typeof document === "undefined") return;
  if (token) {
    document.cookie = `accessToken=${token}; path=/; max-age=604800; SameSite=Lax`;
  } else {
    document.cookie = "accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  }
}

// Client-side synchronization
if (typeof window !== "undefined") {
  // Sync immediately from localStorage on script evaluation
  try {
    const raw = localStorage.getItem("instaclone-auth-storage");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.state?.accessToken) {
        syncAuthCookie(parsed.state.accessToken);
      }
    }
  } catch {}

  // Subscribe to any future store changes (login, logout, refresh)
  useAuthStore.subscribe((state) => {
    syncAuthCookie(state.accessToken);
  });
}

export const authApi = {
  login: async (data: { email: string; password: string }) => {
    const res = await api.post("/auth/login", data);
    if (res.data?.accessToken) {
      syncAuthCookie(res.data.accessToken);
    }
    return res.data;
  },

  register: async (data: {
    email: string;
    username: string;
    password: string;
  }) => {
    const res = await api.post("/auth/register", data);
    return res.data;
  },

  verifyEmail: async (data: { token: string }) => {
    const res = await api.post("/auth/verify-email", data);
    return res.data;
  },

  forgotPassword: async (data: { email: string }) => {
    const res = await api.post("/auth/forgot-password", data);
    return res.data;
  },

  resetPassword: async (data: { token: string; password: string }) => {
    const res = await api.post("/auth/reset-password", data);
    return res.data;
  },

  logout: async () => {
    syncAuthCookie(null);
    try {
      await api.post("/auth/logout");
    } catch {}
  },
};
