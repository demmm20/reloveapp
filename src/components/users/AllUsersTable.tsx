import { useEffect, useMemo, useRef, useState } from "react";
import Badge from "../ui/badge/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { httpGet } from "../../lib/http";
import { Link } from "react-router-dom";
import { useAdminSearch } from "../../context/AdminSearchContext";

type PublicUser = {
  _id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  gender: "male" | "female" | null;
  followerCount: number;
  followingCount: number;
  bio: string | null;
  email?: string | null;
  phone?: string | null;
  isVerified?: boolean;
  createdAt?: string;
};

type SearchResp = {
  data: PublicUser[];
  paging: { page: number; limit: number; total: number; hasNext: boolean };
};

function computeProfileStatus(u: PublicUser): {
  label: string;
  color: "success" | "warning" | "error";
} {
  const hasName =
    (u.firstName && u.firstName.trim()) || (u.lastName && u.lastName.trim());
  const hasAvatar = !!u.avatarUrl;
  const complete = hasName && hasAvatar;
  return complete
    ? { label: "Complete", color: "success" }
    : { label: "Partial", color: "warning" };
}

type AllUsersTableProps = {
  onView?: (userId: string) => void | Promise<void>;
  refreshKey?: number;
};

type FollowPaginationOnly = { pagination?: { totalCount?: number } };

export default function AllUsersTable({
  onView,
  refreshKey,
}: AllUsersTableProps) {
  const { userSearch, setUserSearch } = useAdminSearch();
  const [search, setSearch] = useState(""); // debounced value

  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<PublicUser[]>([]);
  const [total, setTotal] = useState(0);

  const hasNext = useMemo(() => page * limit < total, [page, limit, total]);

  // debounce global userSearch -> local `search` for API usage
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearch(userSearch.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [userSearch]);

  const abortRef = useRef<AbortController | null>(null);
  const countsAbortRef = useRef<AbortController | null>(null);

  // Fetch search results (current page)
  useEffect(() => {
    let mounted = true;

    const fetchUsers = async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (search) params.set("q", search);

        const r = await httpGet<SearchResp>(
          `/admin/users/search?${params.toString()}`,
          controller.signal
        );

        if (!mounted) return;
        setRows(r.data || []);
        setTotal(r.paging?.total || 0);
      } catch (e: any) {
        if (!mounted) return;
        if (e?.name === "AbortError") return;
        setRows([]);
        setTotal(0);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchUsers();
    return () => {
      mounted = false;
      if (abortRef.current) abortRef.current.abort();
    };
  }, [search, page, limit, refreshKey]);

  // hydrate follower/following counts

  return (
    <div className="rounded-2xl border border-gray-200 bg-white pt-4 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex flex-col gap-2 px-5 mb-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            All Users
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {loading
              ? "Loading…"
              : `${total} user${total === 1 ? "" : "s"} found`}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <span className="absolute pointer-events-none -translate-y-1/2 left-4 top-1/2">
              {/* search icon SVG */}
            </span>
            <input
              type="text"
              placeholder="Search users (username, name, email, phone)…"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="dark:bg-dark-900 h-[42px] w-full rounded-lg border border-gray-300 bg-transparent py-2.5 pl-[42px] pr-4 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800 xl:w-[300px]"
            />
          </div>
        </div>
      </div>
      <div className="overflow-hidden">
        <div className="max-w-full px-5 overflow-x-auto sm:px-6 custom-scrollbar">
          <Table>
            <TableHeader className="border-gray-200 border-y dark:border-gray-800">
              <TableRow>
                <TableCell
                  isHeader
                  className="py-3 font-normal text-gray-500 whitespace-nowrap text-start text-theme-sm dark:text-gray-400"
                >
                  User
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3 font-normal whitespace-nowrap text-gray-500 text-start text-theme-sm dark:text-gray-400"
                >
                  Username
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3 font-normal whitespace-nowrap text-gray-500 text-start text-theme-sm dark:text-gray-400"
                >
                  Followers
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3 font-normal whitespace-nowrap text-gray-500 text-start text-theme-sm dark:text-gray-400"
                >
                  Following
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3 font-normal whitespace-nowrap text-gray-500 text-start text-theme-sm dark:text-gray-400"
                >
                  Verification
                </TableCell>
                <TableCell
                  isHeader
                  className="px-4 py-3 font-normal whitespace-nowrap text-gray-500 text-start text-theme-sm dark:text-gray-400"
                >
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {rows.map((u) => {
                const status = computeProfileStatus(u);
                const displayName =
                  [u.firstName || "", u.lastName || ""].join(" ").trim() ||
                  "(no name)";

                // Prefer hydrated counts; fall back to denormalized search fields.
                const followers = u.followerCount ?? 0;
                const following = u.followingCount ?? 0;

                return (
                  <TableRow key={u._id}>
                    <TableCell className="py-4 dark:border-gray-800 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {u.avatarUrl ? (
                            <img
                              src={u.avatarUrl}
                              alt={u.username}
                              className="w-8 h-8 object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 grid place-items-center text-xs text-gray-400">
                              —
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="block font-medium text-gray-700 text-theme-sm dark:text-gray-300">
                            {displayName}
                          </span>
                          <span className="block text-xs text-gray-400 dark:text-gray-500">
                            {u.gender ? u.gender : "—"}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-4 text-gray-700 text-theme-sm dark:text-gray-300 whitespace-nowrap">
                      <Link
                        to={`/u/${u.username}`}
                        className="text-brand-600 hover:underline dark:text-brand-400"
                      >
                        @{u.username}
                      </Link>
                    </TableCell>

                    <TableCell className="px-4 py-4 text-gray-700 text-theme-sm dark:text-gray-300 whitespace-nowrap">
                      {followers}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-gray-700 text-theme-sm dark:text-gray-300 whitespace-nowrap">
                      {following}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-gray-700 text-theme-sm dark:text-gray-300 whitespace-nowrap">
                      <Badge size="sm" color={status.color}>
                        {status.label}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-4 py-4 text-gray-700 text-theme-sm dark:text-gray-300 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onView?.(u._id)}
                          className="rounded-md border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-white/5"
                        >
                          View
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}

              {!loading && rows.length === 0 && (
                <TableRow>
                  <TableCell className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-gray-800 sm:px-6">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Page {page} • {rows.length} / {total}
        </div>
        <div className="flex gap-2">
          <button
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-white/5"
            disabled={loading || page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <button
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-white/5"
            disabled={loading || !hasNext}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
