import { buildDeviceHeaders } from "@/utils/buildDeviceHeaders";
import { devConsole } from "@/utils/devConsole";
import { getDeviceId } from "@/utils/deviceId";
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
      buildDeviceHeaders(config);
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

    devConsole.log("[API ERROR]", {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
    });

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      error.response?.data?.message === "jwt expired"
    ) {
      originalRequest._retry = true;

      try {
        await axios.get(`${BASE_URL}/auth/refresh`, {
          withCredentials: true,
        });

        return apiCall(originalRequest);
      } catch (refreshError) {
        devConsole.log("Refresh token failed");
        throw refreshError;
      }
    }

    throw error;
  },
);
