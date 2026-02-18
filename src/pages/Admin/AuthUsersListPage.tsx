import React, { useEffect, useState } from "react";
import { AdminOnly, useAdminAuth } from "../../context/AdminAuthContext";
import {
  grantAdmin,
  listAuthUsers,
  revokeAdmin,
  type AuthUserLite,
} from "../../lib/authUsersApi";

export default function AuthUsersListPage() {
  return (
    <AdminOnly>
      <PageInner />
    </AdminOnly>
  );
}

function PageInner() {
  const { logout } = useAdminAuth();
  const [q, setQ] = useState("");
  const [role, setRole] = useState<"" | "customer" | "seller" | "admin">("");
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [data, setData] = useState<AuthUserLite[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const fetchList = async () => {
    setLoading(true);
    setErr(null);
    try {
      const r = await listAuthUsers({
        q: q.trim() || undefined,
        role: role || undefined,
        page,
        limit,
      });
      setData(r.data);
      setTotalPages(r.pagination.totalPages || 1);
    } catch (e: any) {
      setErr(e?.message || "Load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(); /* eslint-disable-next-line */
  }, [page, role]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchList();
  };

  const onGrant = async (id: string) => {
    await grantAdmin(id);
    fetchList();
  };
  const onRevoke = async (id: string) => {
    await revokeAdmin(id);
    fetchList();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Auth Users</h1>
          <button
            onClick={logout}
            className="rounded border px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
          >
            Logout
          </button>
        </div>

        <form
          onSubmit={onSearch}
          className="mb-4 flex flex-wrap items-center gap-2"
        >
          <input
            className="w-64 rounded border px-3 py-2 outline-none"
            placeholder="Search email or phone…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as any)}
            className="rounded border px-3 py-2"
          >
            <option value="">All roles</option>
            <option value="customer">Customer</option>
            <option value="seller">Seller</option>
            <option value="admin">Admin</option>
          </select>
          <button className="rounded bg-emerald-600 px-3 py-2 text-white hover:bg-emerald-700">
            Search
          </button>
        </form>

        <div className="overflow-hidden rounded-md border bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left">
              <tr>
                <th className="px-3 py-2">User</th>
                <th className="px-3 py-2">Phone</th>
                <th className="px-3 py-2">Roles</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Last Login</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center">
                    Loading…
                  </td>
                </tr>
              ) : err ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-6 text-center text-red-600"
                  >
                    {err}
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-6 text-center text-slate-500"
                  >
                    No users
                  </td>
                </tr>
              ) : (
                data.map((u) => (
                  <tr key={u._id} className="border-t">
                    <td className="px-3 py-2">
                      <div className="font-medium">
                        {u.emailInfo?.email || "—"}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      {u.phoneInfo?.phoneNumber || "—"}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        {u.roles?.map((r) => (
                          <span
                            key={r}
                            className="rounded bg-slate-100 px-2 py-0.5 text-xs"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-2">{u.status}</td>
                    <td className="px-3 py-2">
                      {u.lastLoginAt
                        ? new Date(u.lastLoginAt).toLocaleString()
                        : "—"}
                    </td>
                    <td className="px-3 py-2">
                      {u.roles?.includes("admin") ? (
                        <button
                          onClick={() => onRevoke(u._id)}
                          className="rounded border px-2 py-1 text-xs hover:bg-slate-100"
                        >
                          Revoke admin
                        </button>
                      ) : (
                        <button
                          onClick={() => onGrant(u._id)}
                          className="rounded bg-emerald-600 px-2 py-1 text-xs text-white hover:bg-emerald-700"
                        >
                          Grant admin
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-3 flex items-center justify-between text-sm">
          <div>
            Page {page} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded border px-3 py-1 disabled:opacity-50"
            >
              Prev
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded border px-3 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
