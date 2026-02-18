// src/lib/usersApi.ts
import { httpGet, httpDelete } from "./http";

export type Users = {
  _id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  gender: "male" | "female" | null;
  followerCount: number;
  followingCount: number;
  bio: string | null;
};

export type AdminUser = Users & {
  email: string | null;
  phone: string | null;
  isVerified?: boolean;
  createdAt?: string; // ISO
};

// Public read (kept as-is; no email/phone here)
export async function getUserById(idOrUsername: string): Promise<Users> {
  return httpGet<Users>(`/user-profiles/${idOrUsername}`);
}

// **New**: Admin details (has email/phone/etc.)
export async function getAdminUserByIdOrUsername(
  idOrUsername: string
): Promise<AdminUser> {
  return httpGet<AdminUser>(`/admin/users/${idOrUsername}`);
}

// Admin hard delete (unchanged)
export async function deleteUserById(
  id: string,
  reason?: string
): Promise<void> {
  const url = reason
    ? `/admin/users/${id}/hard-delete?reason=${encodeURIComponent(reason)}`
    : `/admin/users/${id}/hard-delete`;
  await httpDelete(url);
}

export async function hardDeleteMyAccount(reason?: string): Promise<void> {
  const url = reason
    ? `/me/hard-delete?reason=${encodeURIComponent(reason)}`
    : `/me/hard-delete`;
  await httpDelete(url);
}
