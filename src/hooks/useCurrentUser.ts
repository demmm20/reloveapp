// src/hooks/useCurrentUser.ts
import { useEffect, useState, useCallback } from "react";
import { httpGet } from "../lib/http";

export type Role = "admin" | "staff" | "seller" | "buyer" | string;

export type CurrentUser = {
  id: string | null;
  displayName: string; // never "Account"; can be ""
  photoUrl: string | null;
  email: string | null;
  phoneE164: string | null;
  roles: Role[];
};

// ---------- helpers ----------
function looksLikeObjectId(s?: string | null) {
  return !!s && /^[a-f0-9]{24}$/i.test(s);
}
function getEmail(auth: any): string | null {
  return auth?.email ?? auth?.emailInfo?.email ?? null;
}
function getPhone(auth: any): string | null {
  return auth?.phoneE164 ?? auth?.phone ?? auth?.phoneInfo?.phoneNumber ?? null;
}
function getPhoto(auth: any, profile: any): string | null {
  return (
    profile?.avatarUrl ??
    auth?.photoUrl ??
    auth?.pictureUrl ??
    auth?.picture ??
    null
  );
}
// Prefer USERNAME → full name → auth name → email local → phone → ""
function deriveDisplayName(profile: any, auth: any): string {
  const uname =
    profile?.username && !looksLikeObjectId(profile.username)
      ? String(profile.username)
      : "";

  const full = [profile?.firstName, profile?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  const authName = String(auth?.displayName || auth?.name || "");
  const emailLocal = (getEmail(auth) || "").split("@")[0] || "";
  const phone = getPhone(auth) || "";

  return uname || full || authName || emailLocal || phone || "";
}

// ---------- hook ----------
export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      // These are routed through your VITE_API_BASE (/api) by httpGet
      const [profile, auth, rolesJson] = await Promise.all([
        httpGet<any>("/user-profiles/me"),
        httpGet<any>("/auth-users/me"),
        httpGet<any>("/auth-users/roles/me"),
      ]);

      const u: CurrentUser = {
        id: profile?._id ? String(profile._id) : null,
        displayName: deriveDisplayName(profile, auth), // username-first
        photoUrl: getPhoto(auth, profile),
        email: getEmail(auth),
        phoneE164: getPhone(auth),
        roles: Array.isArray(rolesJson?.roles) ? rolesJson.roles : [],
      };

      setUser(u);
    } catch (e: any) {
      // httpGet throws on non-2xx (incl. 401) — treat as not logged in
      setUser(null);
      setErr(e?.message || "Failed to load user");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return { user, loading, err, refresh: fetchUser };
}
