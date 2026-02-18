import { useEffect, useState } from "react";
import ComponentCard from "../common/ComponentCard";
import {
  listBrandRequestsAdmin,
  reviewBrandRequest,
  type BrandRequestAdmin,
  type BrandRequestStatus,
} from "../../lib/brandsApi";

type ToastFn = (title: string, desc?: string) => void;

type Props = {
  onError: ToastFn;
  onInfo: ToastFn;
  onAnyChange?: () => void; // ping parent to refresh brand list
};

type StatusFilter = "all" | BrandRequestStatus;

const STATUS_TABS: { key: StatusFilter; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "all", label: "All" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const statusBadgeClass: Record<BrandRequestStatus, string> = {
  pending:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700/60",
  approved:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700/60",
  rejected:
    "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700/60",
};

export default function BrandRequestsPane({
  onError,
  onInfo,
  onAnyChange,
}: Props) {
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<BrandRequestAdmin[]>([]);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await listBrandRequestsAdmin(
        status === "all" ? undefined : status
      );
      setRows(data);
    } catch (e: any) {
      onError("Load brand requests failed", e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleReview = async (
    row: BrandRequestAdmin,
    decision: "approved" | "rejected"
  ) => {
    if (reviewingId) return;
    const confirmMsg =
      decision === "approved"
        ? `Approve brand "${row.name}"? This will create an active Brand.`
        : `Reject brand "${row.name}"?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      setReviewingId(row._id);
      await reviewBrandRequest(row._id, { decision });
      onInfo(
        decision === "approved" ? "Brand approved" : "Brand rejected",
        row.name
      );
      onAnyChange?.(); // refresh Brand list outside
      await fetchData();
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ?? e?.message ?? "Review brand failed";
      onError("Review brand failed", msg);
    } finally {
      setReviewingId(null);
    }
  };

  const subtitle =
    status === "pending"
      ? `${rows.length} pending`
      : rows.length
      ? `${rows.length} requests`
      : "No requests";

  return (
    <ComponentCard title="Brand requests" desc={subtitle}>
      {/* Tabs / filters */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-slate-50 p-1 text-xs dark:bg-slate-900/40">
          {STATUS_TABS.map((tab) => {
            const active = tab.key === status;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatus(tab.key)}
                className={[
                  "px-3 py-1 rounded-full font-medium transition",
                  active
                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                ].join(" ")}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void fetchData()}
          className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          Refresh
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="py-6 text-sm text-slate-500">Loading requests…</div>
      ) : rows.length === 0 ? (
        <div className="py-6 text-sm text-slate-500">
          No brand requests{status === "pending" ? " awaiting review." : "."}
        </div>
      ) : (
        <div className="mt-2 space-y-3">
          {rows.map((row) => (
            <div
              key={row._id}
              className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {row.name}
                    </div>
                    {row.slug && (
                      <span className="truncate text-xs text-slate-400">
                        /{row.slug}
                      </span>
                    )}
                  </div>
                  {row.website && (
                    <a
                      href={row.website}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block text-xs text-sky-600 hover:underline dark:text-sky-400"
                    >
                      {row.website}
                    </a>
                  )}
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      Requested at{" "}
                      {new Date(row.createdAt).toLocaleString("id-ID")}
                    </span>
                    {row.supportedCategoryIds?.length ? (
                      <span>
                        {row.supportedCategoryIds.length} category tag
                        {row.supportedCategoryIds.length > 1 ? "s" : ""}
                      </span>
                    ) : (
                      <span>No category linked yet</span>
                    )}
                  </div>
                  {row.note && (
                    <div className="mt-2 rounded-md border border-slate-100 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-slate-300">
                      Seller note: {row.note}
                    </div>
                  )}
                  {row.adminNote && row.status !== "pending" && (
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Admin note: {row.adminNote}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={[
                      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize",
                      statusBadgeClass[row.status],
                    ].join(" ")}
                  >
                    {row.status}
                  </span>

                  {row.status === "pending" && (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => void handleReview(row, "approved")}
                        disabled={reviewingId === row._id}
                        className="rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-600 disabled:opacity-60"
                      >
                        {reviewingId === row._id ? "Saving…" : "Approve"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReview(row, "rejected")}
                        disabled={reviewingId === row._id}
                        className="rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-rose-600 disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </ComponentCard>
  );
}
