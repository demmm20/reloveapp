import { apiCall } from "@/lib/axios";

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
  role: string;
  tokens: {
    accessToken: string;
    expiresIn: number;
    refreshToken: string;
    deviceId: string;
  };
};

export type ForgetPasswordPayload = {
  email: string;
};

export type ForgetPasswordResponse = {
  // TODO: DEFINE RESPONSE
};

export const authService = {
  loginWithPassword: async (payload: LoginWithPasswordPayload) => {
    const res = await apiCall.post<LoginWithPasswordResponse>(
      "/admin/auth/login/password",
      payload,
    );
    return res.data;
  },

  forgetPassword: async (payload: ForgetPasswordPayload) => {
    const res = await apiCall.post<ForgetPasswordResponse>(
      "/admin/auth/forgot-password",
      payload,
    );
    return res.data;
  },
};
