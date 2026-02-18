// src/pages/Users/UsersPage.tsx
import { useState } from "react";
import AllUsersTable from "../../components/users/AllUsersTable";
import ViewUserModal from "../../components/ui/modal/ViewUserModal";

export default function UsersPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <>
      <AllUsersTable
        refreshKey={refreshKey}
        onView={(id) => {
          setSelectedId(id);
          setOpen(true);
        }}
      />
      <ViewUserModal
        isOpen={open}
        userId={selectedId}
        onClose={() => setOpen(false)}
        onDeleted={() => {
          setOpen(false);
          setSelectedId(null);
          setRefreshKey((k) => k + 1);
        }}
      />
    </>
  );
}
