import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL_BE;

if (!BASE_URL && process.env.NODE_ENV === "production") {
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
    if (process.env.NODE_ENV !== "production")
      console.log("[API REQUEST]", {
        method: config.method?.toUpperCase(),
        url: `${config.baseURL}${config.url}`,
        params: config.params,
        data: config.data,
      });
    if (typeof window !== "undefined") {
      // ─── REAL AUTH (uncomment setelah login flow siap) ───────────────────
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      // ─────────────────────────────────────────────────────────────────────
    }
    return config;
  },
  (error) => Promise.reject(error),
);

//interceptor response
apiCall.interceptors.response.use(
  (response) => {
    if (process.env.NODE_ENV !== "production")
      console.log("[API RESPONSE]", {
        url: response.config.url,
        status: response.status,
        data: response.data,
      });

    return response;
  },
  async (error) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const originalRequest = error.config as any;

    if (process.env.NODE_ENV !== "production")
      console.error("[API ERROR]", {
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
        if (process.env.NODE_ENV !== "production")
          console.error("Refresh token failed");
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
