import { devConsole } from "@/utils/devConsole";
import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL_BE;

if (!BASE_URL) {
  throw new Error("Base Url Required!");
}

//create instance
export const apiCall = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10_000,
});

// interceptor request
apiCall.interceptors.request.use(
  (config) => {
    devConsole.log("[API REQUEST]", {
      method: config.method?.toUpperCase(),
      url: `${config.baseURL}${config.url}`,
      params: config.params,
      data: config.data,
    });
    if (typeof window !== "undefined") {
      // ─── ⚠️ MOCK AUTH (DEV ONLY) ─────────────────────────────────────────
      // TODO: Hapus blok ini & uncomment bagian "REAL AUTH" di bawah
      //       setelah login flow + token storage sudah siap.
      //       Ganti MOCK_ADMIN_TOKEN dengan token admin valid dari BE.
      // ─────────────────────────────────────────────────────────────────────
      const MOCK_ADMIN_TOKEN =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OTE1NDMyOWU3MTRhNWVlNGQzNTY4MGUiLCJyb2xlcyI6WyJhZG1pbiJdLCJzdHMiOiJhY3RpdmUiLCJpYXQiOjE3NzYxNTQ4NTIsImV4cCI6MTc3NjE1ODQ1Mn0.FVuyBY_DH33bMEEyeoWQMi3FvbgJ8kN7Ovrljxs8K7AI";
      config.headers.Authorization = `Bearer ${MOCK_ADMIN_TOKEN}`;
      // ─── ⚠️ END MOCK AUTH ─────────────────────────────────────────────────

      // ─── REAL AUTH (uncomment setelah login flow siap) ───────────────────
      // const token = localStorage.getItem("token");
      // if (token) {
      //   config.headers.Authorization = `Bearer ${token}`;
      // }
      // ─────────────────────────────────────────────────────────────────────
    }
    return config;
  },
  (error) => Promise.reject(error),
);

//interceptor response
apiCall.interceptors.response.use(
  (response) => {
    devConsole.log("[API RESPONSE]", {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });

    return response;
  },
  async (error) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const originalRequest = error.config as any;

    devConsole.error("[API ERROR]", {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
    });

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const res = await axios.get(`${BASE_URL}/auth/refresh`, {
          withCredentials: true,
        });

        const newAccessToken = res.data.accessToken;

        if (typeof window !== "undefined") {
          localStorage.setItem("token", newAccessToken);
        }

        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return apiCall(originalRequest);
      } catch (refreshError) {
        devConsole.error("Refresh token failed");

        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }

        throw refreshError;
      }
    }

    throw error;
  },
);
