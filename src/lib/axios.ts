import { authService } from "@/service/authService";
import { sessionManager } from "@/service/sessionManager";
import { buildDeviceHeaders } from "@/utils/buildDeviceHeaders";
import { devConsole } from "@/utils/devConsole";
import axios from "axios";

export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL_BE;

if (!BASE_URL) {
  throw new Error("Base Url Required!");
}

// Helper untuk log hanya di development
const isDev = process.env.NODE_ENV === "development";
const log = (...args: any[]) => {
  if (isDev) console.log(...args);
};
const logError = (...args: any[]) => {
  if (isDev) console.error(...args);
};

//create instance
export const apiCall = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    // Required to bypass ngrok's browser interstitial page.
    // Harmless when the backend is not behind ngrok.
    "ngrok-skip-browser-warning": "1",
  },
});

//interceptor request
apiCall.interceptors.request.use(
  (config) => {
    log("[API REQUEST]", {
      method: config.method?.toUpperCase(),
      url: `${config.baseURL}${config.url}`,
      params: config.params,
      data: config.data,
    });

    if (typeof window !== "undefined") {
      buildDeviceHeaders(config, true);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

//interceptor response
apiCall.interceptors.response.use(
  (response) => {
    log("[API RESPONSE]", {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });

    return response;
  },
  async (error) => {
    const originalRequest = error.config as any;

    logError("[API ERROR]", {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
    });

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const res = await authService.refreshToken();
        sessionManager.setAccessToken(res.accessToken);
        return apiCall(originalRequest);
      } catch (refreshError) {
        logError("Refresh token failed");

        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }

        devConsole.error("[API] Refresh token failed", refreshError);

        if (typeof window !== "undefined") {
          window.location.replace("/signin");
        }

        throw refreshError;
      }
    }

    throw error;
  },
);