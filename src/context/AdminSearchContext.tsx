import { createContext, useContext, useState, ReactNode } from "react";

type AdminSearchContextValue = {
  userSearch: string;
  setUserSearch: (value: string) => void;
};

const AdminSearchContext = createContext<AdminSearchContextValue | undefined>(
  undefined
);

export function AdminSearchProvider({ children }: { children: ReactNode }) {
  const [userSearch, setUserSearch] = useState("");
  return (
    <AdminSearchContext.Provider value={{ userSearch, setUserSearch }}>
      {children}
    </AdminSearchContext.Provider>
  );
}

export function useAdminSearch() {
  const ctx = useContext(AdminSearchContext);
  if (!ctx) {
    throw new Error("useAdminSearch must be used within AdminSearchProvider");
  }
  return ctx;
}
