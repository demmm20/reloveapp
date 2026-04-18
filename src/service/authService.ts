import { apiCall, BASE_URL } from "@/lib/axios";
import { buildDeviceHeaders } from "@/utils/buildDeviceHeaders";
import { PromiseDedup } from "@/utils/asyncLock";
import { AdminRole, isValidRole } from "@/config/roles";
import axios, { AxiosHeaders } from "axios";

const refreshDedup = new PromiseDedup();

export type LoginWithPasswordPayload = {
  /**
   * email or phone number
   */
  identifier: string;
  password: string;
};

export type LoginWithPasswordResponse = {
  message: string;
  userId: string;
  tokens: {
    accessToken: string;
    expiresIn: number;
    deviceId: string;
  };
};

export type ForgetPasswordPayload = {
  email: string;
};

export type ForgetPasswordResponse = {
  // TODO RA-XX: define response shape once endpoint is finalised
};

export type RefreshTokenResponse = {
  accessToken: string;
  expiresIn: number;
  // deviceId is returned by the BE but intentionally ignored — device ID is
  // client-generated and must never be overwritten from a server response.
};

/** Raw shape returned by GET /admin/auth/me — adminRole is an unvalidated string and may be null. */
export type GetMeResponse = {
  userId: string;
  email: string;
  roles: string[];
  adminRole: string | null;
  status: string;
  lastLoginAt: string | null;
};

/** Validated profile — adminRole has been checked against ADMIN_ROLES. */
export type MeProfile = Omit<GetMeResponse, "adminRole"> & {
  adminRole: AdminRole;
};

export function parseMeProfile(raw: GetMeResponse): MeProfile | null {
  if (!raw.adminRole || !isValidRole(raw.adminRole)) return null;
  return { ...raw, adminRole: raw.adminRole };
}

export const authService = {
  loginWithPassword: async (payload: LoginWithPasswordPayload) => {
    // Goes through the Next.js proxy so the refreshToken cookie is set on the
    // frontend domain (Vercel) rather than the backend domain (ngrok / Cloud Run).
    const res = await apiCall.post<LoginWithPasswordResponse>(
      "/api/auth/login",
      payload,
      { baseURL: "" },
    );
    return res.data;
  },

  refreshToken: () => {
    return refreshDedup.run("refreshToken", async () => {
      const headers = new AxiosHeaders();
      buildDeviceHeaders({ headers }, false);

      // Goes through the Next.js proxy so the cookie is forwarded server-side
      // and the rotated cookie is re-set on the frontend domain.
      const res = await axios.post<RefreshTokenResponse>(
        "/api/auth/refresh",
        {},
        { withCredentials: true, headers },
      );
      return res.data;
    });
  },

  forgetPassword: async (payload: ForgetPasswordPayload) => {
    const res = await apiCall.post<ForgetPasswordResponse>(
      "/admin/auth/forgot-password",
      payload,
    );
    return res.data;
  },

  getMe: async () => {
    // Goes through the Next.js proxy to avoid a direct browser→ngrok request
    // which can hang indefinitely due to cross-origin network issues.
    const res = await apiCall.get<{ message: string; data: GetMeResponse }>(
      "/api/auth/me",
      { baseURL: "" },
    );
    return res.data.data;
  },
};
