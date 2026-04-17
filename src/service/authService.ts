import { apiCall, BASE_URL } from "@/lib/axios";
import { buildDeviceHeaders } from "@/utils/buildDeviceHeaders";
import { AsyncLock } from "@/utils/asyncLock";
import axios, { AxiosHeaders } from "axios";

const refreshLock = new AsyncLock();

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
  // TODO: DEFINE RESPONSE
};

export type RefreshTokenResponse = {
  accessToken: string;
  expiresIn: number;
  deviceId: string;
};

export type GetMeResponse = {
  userId: string;
  email: string;
  roles: string[];
  adminRole: string;
  status: string;
  lastLoginAt: string;
};

export const authService = {
  loginWithPassword: async (payload: LoginWithPasswordPayload) => {
    const res = await apiCall.post<LoginWithPasswordResponse>(
      "/admin/auth/login",
      payload,
    );
    return res.data;
  },

  refreshToken: () => {
    //Mutex untuk refreshToken
    return refreshLock.runExclusive("refreshToken", async () => {
      const headers = new AxiosHeaders();
      buildDeviceHeaders({ headers }, false);

      const res = await axios.post<RefreshTokenResponse>(
        `${BASE_URL}/admin/auth/refresh`,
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
    const res = await apiCall.get<GetMeResponse>("/admin/auth/me");
    return res.data;
  },
};
