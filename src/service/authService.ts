import { apiCall } from "@/lib/axios";

type LoginWithPasswordPayload = {
  /**
   * email or phone number
   */
  identifier: string;
  password: string;
};

type LoginWithPasswordResponse = {
  message: string;
  userId: string;
  tokens: {
    accessToken: string;
    expiresIn: number;
    refreshToken: string;
    deviceId: string;
  };
};

export const authService = {
  loginWithPassword: async (payload: LoginWithPasswordPayload) => {
    const res = await apiCall.post<LoginWithPasswordResponse>(
      "/auth/login/password",
      payload,
    );
    return res.data;
  },
};
