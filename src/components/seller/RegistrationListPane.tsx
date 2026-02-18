// ==============================================
// /src/components/seller/RegistrationListPane.tsx
// ==============================================
import { useEffect, useMemo, useState } from "react";
import ComponentCard from "../common/ComponentCard";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import {
  sellerAdminApi,
  type AdminListParams,
  type AdminRegistrationItem,
} from "../../lib/sellerAdminApi";

export default function RegistrationListPane({
  selectedId,
  onSelect,
  onError,
  refreshKey,
}: {
  selectedId?: string | null;
  onSelect: (id: string) => void;
  onError: (title: string, desc?: string) => void;
  refreshKey?: number;
}) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<AdminListParams["status"]>("pending");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<AdminRegistrationItem[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const params = useMemo<AdminListParams>(
    () => ({ q, status, sort, page, limit }),
    [q, status, sort, page, limit]
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    sellerAdminApi
      .list(params, controller.signal)
      .then((res) => {
        setRows(res.items);
        setTotal(res.total);
        setPages(res.pages);
      })
      .catch((e: any) => {
        if (e?.name === "AbortError") return;
        onError("Failed to load registrations", e?.message);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    params.q,
    params.status,
    params.sort,
    params.page,
    params.limit,
    refreshKey,
  ]);

  return (
    <ComponentCard title="Seller registrations" desc={`${total} total`}>
      <div className="flex flex-col gap-3">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex-1 min-w-[240px]">
            <Input
              placeholder="Search Nama, NIK, or email…"
              value={q}
              onChange={(e: any) => setQ(e.target.value)}
            />
          </div>
          <select
            className="h-9 rounded-md border border-slate-200 bg-white px-2 text-sm"
            value={status || ""}
            onChange={(e) => setStatus((e.target.value || undefined) as any)}
            title="Status filter"
          >
            <option value="">All</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select
            className="h-9 rounded-md border border-slate-200 bg-white px-2 text-sm"
            value={sort}
            onChange={(e) => setSort(e.target.value as any)}
            title="Sort"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>

        {/* List */}
        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 overflow-hidden">
          {loading && (
            <div className="p-4 text-sm text-slate-500">Loading…</div>
          )}
          {!loading && rows.length === 0 && (
            <div className="p-4 text-sm text-slate-500">
              No registrations found.
            </div>
          )}
          {rows.map((r) => {
            const pd = r.personalData;
            const raw = pd?.raw;

            return (
              <button
                key={r._id}
                className={`w-full text-left p-3 hover:bg-slate-50 flex items-center gap-3 ${
                  selectedId === r._id ? "bg-slate-50" : ""
                }`}
                onClick={() => onSelect(r._id)}
              >
                <div className="flex-1">
                  <div className="font-medium">
                    {raw?.Nama || pd?.fullName || "(no name)"}
                  </div>
                  <div className="text-xs text-slate-500">
                    {r.userEmail || "—"}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    NIK: {raw?.NIK || pd?.nik || "—"}
                    {typeof r.retryCount === "number" && (
                      <> • Retries: {r.retryCount}</>
                    )}
                  </div>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full border ${
                    r.status === "pending"
                      ? "bg-amber-50 border-amber-200 text-amber-700"
                      : r.status === "approved"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : r.status === "rejected"
                      ? "bg-rose-50 border-rose-200 text-rose-700"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}
                >
                  {r.status}
                </span>
              </button>
            );
          })}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Page {page} / {pages}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              Prev
            </Button>
            <Button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page >= pages}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </ComponentCard>
  );
}
