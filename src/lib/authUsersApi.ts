import { httpGet, httpPost } from "./http";

export type AuthUserLite = {
  _id: string;
  roles: string[];
  status: "active" | "disabled" | "locked" | string;
  emailInfo?: { email: string | null };
  phoneInfo?: { phoneNumber: string | null };
  lastLoginAt?: string | null;
  createdAt: string;
};

export type ListResp = {
  data: AuthUserLite[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export async function listAuthUsers(params: {
  q?: string;
  role?: "customer" | "seller" | "admin";
  page?: number;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.role) qs.set("role", params.role);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const s = qs.toString();
  return httpGet<ListResp>(`/auth-users/admin/list${s ? `?${s}` : ""}`);
}

export async function grantAdmin(userId: string) {
  // if you implemented :id style:
  // return httpPost(`/auth-users/roles/grant/${userId}`, { role: 'admin' });
  return httpPost(`/auth-users/roles/grant`, {
    targetUserId: userId,
    role: "admin",
  });
}

export async function revokeAdmin(userId: string) {
  // return httpPost(`/auth-users/roles/revoke/${userId}`, { role: 'admin' });
  return httpPost(`/auth-users/roles/revoke`, {
    targetUserId: userId,
    role: "admin",
  });
}
