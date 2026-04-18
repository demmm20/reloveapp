import { authService } from "@/service/authService";
import { sessionManager } from "@/service/sessionManager";
import { buildDeviceHeaders } from "@/utils/buildDeviceHeaders";
import { devConsole } from "@/utils/devConsole";
import axios from "axios";

export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL_BE;

if (!BASE_URL) {
  throw new Error("Base Url Required!");
}

//create instance
export const apiCall = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    // Only sent in local dev where the backend may be tunnelled through ngrok.
    // Omitting it in production avoids an unnecessary CORS preflight header.
    ...(process.env.NODE_ENV !== "production" && {
      "ngrok-skip-browser-warning": "1",
    }),
  },
});

//interceptor request
apiCall.interceptors.request.use(
  (config) => {
    devConsole.log("[API REQUEST]", {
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
        const res = await authService.refreshToken();
        sessionManager.setAccessToken(res.accessToken);
        return apiCall(originalRequest);
      } catch (refreshError) {
        devConsole.error("[API] Refresh token failed", refreshError);
        throw refreshError;
      }
    }

    throw error;
  },
);
