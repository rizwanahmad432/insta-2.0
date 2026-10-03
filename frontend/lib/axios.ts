import axios from "axios";
import { useAuthStore } from "@/store/auth.store";

export const api = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // If request data is FormData, remove Content-Type so Axios/browser computes correct multipart boundary
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { refreshToken, user } = useAuthStore.getState();
        const userId = user?.id;

        if (!refreshToken || !userId) {
          throw new Error("No refresh token or user id");
        }

        const response = await axios.post(
          "http://localhost:3000/api/auth/refresh",
          { userId, refreshToken }
        );

        const { accessToken, refreshToken: newRefresh, user: refreshedUser } =
          response.data;

        const currentUser = refreshedUser || useAuthStore.getState().user!;
        useAuthStore.getState().setAuth(
          currentUser,
          accessToken,
          newRefresh || refreshToken
        );

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        if (typeof FormData !== "undefined" && originalRequest.data instanceof FormData) {
          delete originalRequest.headers["Content-Type"];
        }
        return api(originalRequest);
      } catch (refreshError: any) {
        // Only force logout if refresh explicitly fails with auth error or missing token
        if (
          refreshError?.response?.status === 401 ||
          refreshError?.response?.status === 403 ||
          !useAuthStore.getState().refreshToken
        ) {
          useAuthStore.getState().clearAuth();
          if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
            window.location.href = "/login";
          }
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
