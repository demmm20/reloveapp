// e.g. src/layouts/AdminLayout.tsx
import AppHeader from "./AppHeader";
import { AdminSearchProvider } from "../context/AdminSearchContext";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <AdminSearchProvider>
      <AppHeader />
      <Outlet />
    </AdminSearchProvider>
  );
}
