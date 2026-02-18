import React, { createContext, useContext, useMemo, useState } from "react";
import {
  loginAdmin as apiLoginAdmin,
  logout as apiLogout,
} from "../lib/authApi";

type AdminAuth = {
  isAuthed: boolean;
  roles: string[];
  loginAdmin: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
};

const Ctx = createContext<AdminAuth | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [roles, setRoles] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem("roles") || "[]")
  );
  const isAuthed = !!localStorage.getItem("accessToken");

  const loginAdmin = async (identifier: string, password: string) => {
    const r = await apiLoginAdmin(identifier, password);
    setRoles(r.roles || []);
  };

  const logout = () => {
    apiLogout();
    setRoles([]);
    window.location.href = "/admin/login";
  };

  const value = useMemo(
    () => ({ isAuthed, roles, loginAdmin, logout }),
    [isAuthed, roles]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdminAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return v;
}

// Route guard HOC (simple)
export function AdminOnly({ children }: { children: React.ReactNode }) {
  const { isAuthed, roles } = useAdminAuth();
  const isAdmin = roles.includes("admin");
  if (!isAuthed || !isAdmin) {
    if (typeof window !== "undefined") window.location.href = "/admin/login";
    return null;
  }
  return <>{children}</>;
}
