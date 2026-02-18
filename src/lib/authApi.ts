import { httpGet, httpPost } from "./http";

export type Tokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type AdminLoginResp = {
  message: string;
  userId: string;
  roles: string[];
  tokens: Tokens;
};

export async function loginAdmin(identifier: string, password: string) {
  const r = await httpPost<AdminLoginResp>("/auth/login/password", {
    identifier,
    password,
  });
  localStorage.setItem("accessToken", r.tokens.accessToken);
  localStorage.setItem("refreshToken", r.tokens.refreshToken);
  localStorage.setItem("adminUserId", r.userId);
  localStorage.setItem("roles", JSON.stringify(r.roles || []));
  return r;
}

export function logout() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("adminUserId");
  localStorage.removeItem("roles");
}

export async function getMyAdminProfile() {
  // optional whoami for admin bootstrap
  return httpGet<{ roles: string[]; profile: any }>("/auth-users/admin/me");
}
