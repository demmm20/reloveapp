import { create } from "zustand";

type AuthState = {
  userId: string | null;
  role: string[];
  isAuthenticated: boolean;
  setAuth: (data: Omit<AuthState, "setAuth" | "clearAuth">) => void;
  clearAuth: () => void;
};

const initialState: Omit<AuthState, "setAuth" | "clearAuth"> = {
  userId: null,
  role: [],
  isAuthenticated: false,
};

export const useAuthStore = create<AuthState>()((set) => ({
  ...initialState,
  setAuth: (data) => set({ ...data }),
  clearAuth: () => set({ ...initialState }),
}));
