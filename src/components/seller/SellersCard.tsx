import { useEffect, useMemo, useRef, useState } from "react";
// Use your shared HTTP helpers everywhere for consistent auth/headers.
import { httpGet, httpPatch, httpDelete } from "../../lib/http";

/** ================= Types (mirror BE responses) ================= */
export type AdminSellerListItem = {
  id: string;
  email?: string | null;
  username?: string | null; // may be missing from BE list; we fill via /user-profiles/admin/basic
  sellerRegisteredAt: string | null;
  productCount: number;
  productSoldCount: number;
  hasVoucher: boolean;
  isCrownSeller: boolean;
  ratingCount: number;
  ratingSum: number;
  avgRating: number; // 0..5 with 2 decimals (server may also provide)
  isSuspended?: boolean;
};

export type AdminSellerListResponse = {
  items: AdminSellerListItem[];
  total: number;
  page: number;
  pages: number;
};

/** Product cards from /products/cards */
type ProductCard = {
  _id: string;
  name: string;
  price: number;
  finalPrice: number;
  discountPercent?: number;
  imageUrl?: string;
  sellerId: string;
  hasDefect: boolean;
  isActive: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
};

type ProductCardsResp = {
  data: ProductCard[];
  pagination: {
    nextCursor?: string;
    hasMore: boolean;
    total: number;
  };
};

/** Basic user (for username/identity lookup) */
type BasicUser = {
  id: string;
  username?: string | null;
  email?: string | null;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
};

/** ================= Utils ================= */
function useDebounced<T>(value: T, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function clsx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function formatDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

function avgRatingOf(it: AdminSellerListItem) {
  if (!it?.ratingCount) return 0;
  return +(it.ratingSum / it.ratingCount).toFixed(2);
}

/** ================= API ================= */
async function fetchAdminSellers(
  params: Record<string, any>
): Promise<AdminSellerListResponse> {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    q.set(k, String(v));
  });
  const url = `/seller/admin/sellers${q.toString() ? `?${q.toString()}` : ""}`;
  return httpGet<AdminSellerListResponse>(url);
}

async function fetchSellerProducts(opts: {
  sellerId: string;
  limit?: number;
  cursor?: string;
}): Promise<ProductCardsResp> {
  const q = new URLSearchParams();
  q.set("sellerId", opts.sellerId);
  q.set("includeSeller", "false");
  q.set("limit", String(opts.limit ?? 20));
  if (opts.cursor) q.set("cursor", opts.cursor);
  const url = `/products/cards?${q.toString()}`;
  return httpGet<ProductCardsResp>(url);
}

/** Quick helper: fetch only total count for a seller */
async function fetchSellerProductsTotal(
  sellerId: string
): Promise<number | null> {
  const resp = await fetchSellerProducts({ sellerId, limit: 1 });
  const total = resp?.pagination?.total;
  return typeof total === "number" ? total : null;
}

/** Batch-fetch basic users to resolve usernames/identity */
async function fetchBasicUsersByIds(ids: string[]): Promise<BasicUser[]> {
  if (!ids.length) return [];
  const q = new URLSearchParams();
  ids.forEach((id) => q.append("ids", id));
  // Endpoint must return: [{ id, username, email, phone, firstName, lastName }]
  return httpGet<BasicUser[]>(`/user-profiles/admin/basic?${q.toString()}`);
}

/** ================= Basics fetching: cache + cooldown to avoid 429 ================= */

/** Module-level caches survive StrictMode remounts in dev */
const BASIC_CACHE = new Map<string, BasicUser | undefined>();
const BASIC_ATTEMPT_AT = new Map<string, number>(); // id -> last attempt ts
const BASIC_COOLDOWN_MS = 6000; // wait this long after a failed/429 attempt
const BASIC_BATCH_SIZE = 50;

/** Prefetch basics for the visible seller IDs (batched, cached, 429-aware) */
function useUserBasics(ids: string[]) {
  const [map, setMap] = useState<Record<string, BasicUser | undefined>>({});
  const pending = useRef(false);
  const unmounted = useRef(false);
  const [tick, setTick] = useState(0); // allow manual re-run after cooldown

  // Hydrate from module cache immediately when ids change
  useEffect(() => {
    if (!ids?.length) return;
    const patch: Record<string, BasicUser | undefined> = {};
    let has = false;
    ids.forEach((id) => {
      if (BASIC_CACHE.has(id)) {
        patch[id] = BASIC_CACHE.get(id);
        has = true;
      }
    });
    if (has) setMap((prev) => ({ ...patch, ...prev }));
  }, [ids]);

  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
    };
  }, []);

  useEffect(() => {
    if (!ids?.length) return;
    if (pending.current) return;

    // compute ids we still need (not in cache AND not already in local map)
    const now = Date.now();
    const need = Array.from(new Set(ids)).filter((id) => {
      if (BASIC_CACHE.has(id)) return false;
      // respect per-id cooldown
      const last = BASIC_ATTEMPT_AT.get(id) ?? 0;
      if (now - last < BASIC_COOLDOWN_MS) return false;
      return true;
    });

    if (!need.length) return;

    const batch = need.slice(0, BASIC_BATCH_SIZE); // cap to keep URL short
    pending.current = true;
    // mark attempt time up-front to prevent concurrent calls for same ids
    const stamp = Date.now();
    batch.forEach((id) => BASIC_ATTEMPT_AT.set(id, stamp));

    fetchBasicUsersByIds(batch)
      .then((rows) => {
        // build result map
        const patch: Record<string, BasicUser | undefined> = {};
        rows.forEach((u) => {
          const bu: BasicUser = {
            id: u.id,
            username: u.username ?? null,
            email: u.email ?? null,
            phone: (u as any).phone ?? null,
            firstName: (u as any).firstName ?? null,
            lastName: (u as any).lastName ?? null,
          };
          patch[u.id] = bu;
          BASIC_CACHE.set(u.id, bu); // write-through cache
        });

        // Make sure we also cache "not found" ids to avoid re-hammering.
        const returned = new Set(rows.map((r) => r.id));
        batch.forEach((id) => {
          if (!returned.has(id)) {
            BASIC_CACHE.set(id, undefined);
          }
        });

        if (!unmounted.current) {
          setMap((prev) => ({ ...prev, ...patch }));
        }
      })
      .catch((err) => {
        // If rate-limited, just wait; we already stamped attempt time.
        const msg = String(err?.message ?? err);
        if (!/429|Too Many Requests/i.test(msg)) {
          // Non-429 errors: still cache undefined to avoid hot-looping
          batch.forEach((id) => BASIC_CACHE.set(id, undefined));
          if (!unmounted.current) {
            const patch: Record<string, undefined> = {};
            batch.forEach((id) => (patch[id] = undefined));
            setMap((prev) => ({ ...prev, ...patch }));
          }
        } else {
          // Backoff: when cooldown passes, effect will naturally retry
          setTimeout(() => {
            if (!unmounted.current) setTick((t) => t + 1);
          }, BASIC_COOLDOWN_MS + 250);
        }
      })
      .finally(() => {
        pending.current = false;
      });
  }, [ids, tick]);

  return map; // { [id]: BasicUser | undefined }
}

/** Prefetch totals for the visible seller IDs on the current page */
function useSellerTotals(ids: string[]) {
  const [totals, setTotals] = useState<Record<string, number | null>>({});
  const loading = useRef<Set<string>>(new Set());
  const unmounted = useRef(false);

  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
    };
  }, []);

  useEffect(() => {
    if (!ids?.length) return;

    const toFetch = ids.filter(
      (id) => !(id in totals) && !loading.current.has(id)
    );
    if (!toFetch.length) return;

    toFetch.forEach((id) => loading.current.add(id));

    (async () => {
      await Promise.allSettled(
        toFetch.map(async (id) => {
          try {
            const total = await fetchSellerProductsTotal(id);
            if (!unmounted.current) {
              setTotals((prev) => ({ ...prev, [id]: total }));
            }
          } finally {
            loading.current.delete(id);
          }
        })
      );
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  return totals; // { [sellerId]: number|null }
}

/** ===== Small helpers to try multiple routes (seller/admin vs admin) ===== */
async function tryPatchPaths<T>(paths: string[], body: any): Promise<T> {
  let lastErr: unknown;
  for (const p of paths) {
    try {
      return await httpPatch<T>(p, body ?? {});
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

async function tryDeletePaths<T>(paths: string[]): Promise<T | undefined> {
  let lastErr: unknown;
  for (const p of paths) {
    try {
      return await httpDelete<T>(p);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

/** ===== Admin actions (explicit prefix ensures Vite proxy hits) ===== */
async function adminSuspendSeller(sellerId: string, reason?: string) {
  return tryPatchPaths<{ ok: boolean }>(
    [
      `/seller/admin/sellers/${sellerId}/suspend`,
      `/admin/sellers/${sellerId}/suspend`,
    ],
    { reason }
  );
}

async function adminUnsuspendSeller(sellerId: string) {
  return tryPatchPaths<{ ok: boolean }>(
    [
      `/seller/admin/sellers/${sellerId}/unsuspend`,
      `/admin/sellers/${sellerId}/unsuspend`,
    ],
    {}
  );
}

async function adminRevokeSellerAccess(sellerId: string, reason?: string) {
  return tryPatchPaths<{ ok: boolean }>(
    [
      `/seller/admin/sellers/${sellerId}/revoke-access`,
      `/admin/sellers/${sellerId}/revoke-access`,
    ],
    { reason }
  );
}

async function adminHardDeleteSeller(sellerId: string) {
  return tryDeletePaths<{ ok: boolean; sellerDeleted?: number }>([
    `/seller/admin/sellers/${sellerId}/hard-delete`,
    `/admin/sellers/${sellerId}/hard-delete`,
  ]);
}

/** ================= Drawer (Seller detail + products) ================= */
function SellerDrawer({
  open,
  onClose,
  seller,
  onDidMutate,
  basic,
}: {
  open: boolean;
  onClose: () => void;
  seller: AdminSellerListItem | null;
  onDidMutate?: () => void;
  basic?: BasicUser;
}) {
  const [tab, setTab] = useState<"overview" | "products">("overview");

  // products state
  const [pLoading, setPLoading] = useState(false);
  const [pError, setPError] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductCard[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [total, setTotal] = useState<number | undefined>(undefined);
  const [liveTotal, setLiveTotal] = useState<number | null>(null);

  const firstLoadRef = useRef(false);

  // admin action banners
  const [actionLoading, setActionLoading] = useState<
    null | "suspend" | "unsuspend" | "revoke" | "delete"
  >(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  // Reset when seller changes
  useEffect(() => {
    setTab("overview");
    setProducts([]);
    setNextCursor(undefined);
    setTotal(undefined);
    setPError(null);
    setPLoading(false);
    setLiveTotal(null);
    firstLoadRef.current = false;

    // reset action banners
    setActionMsg(null);
    setActionErr(null);
    setActionLoading(null);
  }, [seller?.id]);

  // Prefetch total for overview header as soon as the drawer opens
  useEffect(() => {
    if (!open || !seller?.id) return;
    let cancelled = false;
    (async () => {
      try {
        const t = await fetchSellerProductsTotal(seller.id);
        if (!cancelled) setLiveTotal(typeof t === "number" ? t : null);
      } catch {
        if (!cancelled) setLiveTotal(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, seller?.id]);

  // Auto load first page when tab=products
  useEffect(() => {
    if (!open || !seller || tab !== "products") return;
    if (firstLoadRef.current) return;
    void loadMore(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, seller?.id, tab]);

  async function loadMore(initial = false) {
    if (!seller?.id) return;
    try {
      setPLoading(true);
      setPError(null);
      const resp = await fetchSellerProducts({
        sellerId: seller.id,
        limit: 20,
        cursor: initial ? undefined : nextCursor,
      });
      if (initial) {
        setProducts(resp.data);
      } else {
        setProducts((prev) => [...prev, ...resp.data]);
      }
      setNextCursor(resp.pagination.nextCursor);
      setTotal(resp.pagination.total);
      firstLoadRef.current = true;
    } catch (e: any) {
      setPError(e?.message || "Failed to load products");
    } finally {
      setPLoading(false);
    }
  }

  async function doSuspend() {
    if (!seller?.id) return;
    const reason =
      window.prompt("Reason for suspension? (optional)") || undefined;
    if (
      !window.confirm(
        "Suspend this seller? They will be blocked from listing/fulfilling."
      )
    )
      return;
    try {
      setActionLoading("suspend");
      setActionErr(null);
      await adminSuspendSeller(seller.id, reason);
      setActionMsg("Seller suspended.");
      onDidMutate?.();
    } catch (e: any) {
      setActionErr(e?.message || "Failed to suspend seller");
    } finally {
      setActionLoading(null);
    }
  }

  async function doUnsuspend() {
    if (!seller?.id) return;
    if (!window.confirm("Unsuspend this seller?")) return;
    try {
      setActionLoading("unsuspend");
      setActionErr(null);
      await adminUnsuspendSeller(seller.id);
      setActionMsg("Seller unsuspended.");
      onDidMutate?.();
    } catch (e: any) {
      setActionErr(e?.message || "Failed to unsuspend seller");
    } finally {
      setActionLoading(null);
    }
  }

  async function doRevokeAccess() {
    if (!seller?.id) return;
    const reason =
      window.prompt("Reason for revoking seller access? (optional)") ||
      undefined;
    if (
      !window.confirm(
        "Revoke seller access? This removes their seller capability."
      )
    )
      return;
    try {
      setActionLoading("revoke");
      setActionErr(null);
      await adminRevokeSellerAccess(seller.id, reason);
      setActionMsg("Seller access revoked.");
      onDidMutate?.();
    } catch (e: any) {
      setActionErr(e?.message || "Failed to revoke seller access");
    } finally {
      setActionLoading(null);
    }
  }

  async function doHardDeleteSeller() {
    if (!seller?.id) return;
    if (
      !window.confirm("HARD DELETE seller-related data? This is irreversible.")
    )
      return;
    try {
      setActionLoading("delete");
      setActionErr(null);
      const res = await adminHardDeleteSeller(seller.id);
      console.log(res);
      setActionMsg(res?.ok ? "Seller hard-deleted." : "Delete request sent.");
      // Refresh products tab view (will likely 0 out)
      setProducts([]);
      setNextCursor(undefined);
      setTotal(undefined);
      firstLoadRef.current = false;
      onDidMutate?.();
      if (tab === "products") void loadMore(true);
    } catch (e: any) {
      setActionErr(e?.message || "Failed to hard-delete seller");
    } finally {
      setActionLoading(null);
    }
  }

  const resolvedUsername =
    (seller?.username ?? basic?.username ?? undefined) || null;

  return (
    <div
      className={clsx(
        "fixed inset-0 z-40 transition",
        open ? "pointer-events-auto" : "pointer-events-none"
      )}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={clsx(
          "absolute inset-0 bg-slate-900/40 transition-opacity",
          open ? "opacity-100" : "opacity-0"
        )}
      />
      {/* Panel */}
      <div
        className={clsx(
          "absolute right-0 top-0 h-full w-full max-w-3xl translate-x-0 transform bg-white shadow-2xl transition-all dark:bg-boxdark",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
              {resolvedUsername
                ? `@${resolvedUsername.replace(/^@/, "")}`
                : "Seller"}
            </h3>
            {seller?.id && (
              <p className="text-xs text-slate-500">
                ID: <span className="font-mono">{seller.id}</span>
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>

        {/* Optional action banner */}
        {(actionMsg || actionErr) && (
          <div
            className={clsx(
              "mx-4 mt-3 rounded-md border p-3 text-sm",
              actionErr
                ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-300"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-300"
            )}
          >
            {actionErr || actionMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="mt-3 flex items-center gap-2 border-b border-slate-200 px-4 dark:border-slate-800">
          <TabButton
            active={tab === "overview"}
            onClick={() => setTab("overview")}
          >
            Overview
          </TabButton>
          <TabButton
            active={tab === "products"}
            onClick={() => setTab("products")}
          >
            Products
          </TabButton>
        </div>

        {/* Content */}
        <div className="h-[calc(100%-150px)] overflow-y-auto p-4">
          {tab === "overview" && seller && (
            <Overview
              seller={seller}
              liveTotal={liveTotal}
              resolvedUsername={resolvedUsername || undefined}
              onSuspend={doSuspend}
              onUnsuspend={doUnsuspend}
              onRevoke={doRevokeAccess}
              onHardDelete={doHardDeleteSeller}
              actionLoading={actionLoading}
              basic={basic}
            />
          )}

          {tab === "products" && (
            <div>
              {/* Toolbar */}
              <div className="mb-3 text-sm text-slate-500">
                {typeof (total ?? liveTotal) === "number"
                  ? `${(total ?? liveTotal)!} total products`
                  : "—"}
              </div>

              {/* States */}
              {pError && (
                <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 p-3 text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-300">
                  {pError}
                </div>
              )}

              {!pError && products.length === 0 && !pLoading && (
                <div className="py-8 text-center text-slate-500">
                  No products.
                </div>
              )}

              {/* Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <article
                    key={p._id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-boxdark"
                  >
                    {p.imageUrl ? (
                      <div className="aspect-[4/3] w-full bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[4/3] w-full bg-slate-100" />
                    )}
                    <div className="p-3">
                      <h4 className="line-clamp-1 text-sm font-medium text-slate-800 dark:text-slate-100">
                        {p.name}
                      </h4>
                      <div className="mt-1 flex items-center justify-between">
                        <div className="text-sm text-slate-700 dark:text-slate-300">
                          Rp{" "}
                          {Number(p.finalPrice || p.price).toLocaleString(
                            "id-ID"
                          )}
                        </div>
                        {p.discountPercent ? (
                          <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            -{p.discountPercent}%
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                        <span>
                          {p.hasDefect
                            ? "Preloved / Has defect"
                            : "Like new / No defect"}
                        </span>
                        <span
                          className={clsx(
                            p.isActive ? "text-emerald-600" : "text-slate-400"
                          )}
                        >
                          {p.isActive ? "Active" : "Archived"}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Load more */}
              <div className="mt-4 flex items-center justify-center">
                <button
                  disabled={pLoading || !nextCursor}
                  onClick={() => loadMore(false)}
                  className={clsx(
                    "rounded-md border px-3 py-1.5 text-sm",
                    pLoading || !nextCursor
                      ? "cursor-not-allowed border-slate-200 text-slate-300 dark:border-slate-800 dark:text-slate-600"
                      : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  )}
                >
                  {pLoading ? "Loading…" : nextCursor ? "Load more" : "No more"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "relative -mb-px px-4 py-2 text-sm",
        active
          ? "border-b-2 border-slate-800 font-medium text-slate-800 dark:border-white dark:text-white"
          : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      )}
    >
      {children}
    </button>
  );
}

function Overview({
  seller,
  liveTotal,
  resolvedUsername,
  onSuspend,
  onUnsuspend,
  onRevoke,
  onHardDelete,
  actionLoading,
  basic,
}: {
  seller: AdminSellerListItem;
  liveTotal?: number | null;
  resolvedUsername?: string;
  onSuspend: () => void;
  onUnsuspend: () => void;
  onRevoke: () => void;
  onHardDelete: () => void;
  actionLoading: null | "suspend" | "unsuspend" | "revoke" | "delete";
  basic?: BasicUser;
}) {
  const productsValue =
    typeof liveTotal === "number" ? liveTotal : seller.productCount;

  const busy = (k: typeof actionLoading) =>
    actionLoading !== null && actionLoading === k;

  const fullName =
    [basic?.firstName || "", basic?.lastName || ""].join(" ").trim() || "—";
  const phone = basic?.phone || "—";
  const email = seller.email || basic?.email || "—";

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-boxdark">
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Seller Info
        </h4>
        <div className="mt-2 space-y-1 text-sm">
          <div>
            <span className="text-slate-500">Username: </span>
            <span className="font-medium">
              {resolvedUsername
                ? `@${resolvedUsername.replace(/^@/, "")}`
                : "—"}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Name: </span>
            <span className="font-medium">{fullName}</span>
          </div>
          <div>
            <span className="text-slate-500">Phone: </span>
            <span className="font-medium">{phone}</span>
          </div>
          <div>
            <span className="text-slate-500">Email: </span>
            <span className="font-medium">{email}</span>
          </div>
          <div>
            <span className="text-slate-500">Registered: </span>
            <span className="font-medium">
              {formatDate(seller.sellerRegisteredAt)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {seller.isCrownSeller && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                Crown
              </span>
            )}
            {seller.hasVoucher && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                Voucher
              </span>
            )}
            {seller.isSuspended && (
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                Suspended
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-boxdark">
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Performance
        </h4>
        <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
          <Metric label="Products" value={productsValue} />
          <Metric label="Sold" value={seller.productSoldCount} />
          <Metric label="Avg Rating" value={avgRatingOf(seller)} />
        </div>
      </div>

      {/* Admin Actions */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-boxdark sm:col-span-2">
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Quick Actions
        </h4>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            disabled={busy("suspend") || busy("unsuspend")}
            onClick={seller.isSuspended ? onUnsuspend : onSuspend}
            className={clsx(
              "rounded-md border px-3 py-1.5 text-sm",
              "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800",
              (busy("suspend") || busy("unsuspend")) && "cursor-wait opacity-60"
            )}
          >
            {seller.isSuspended
              ? busy("unsuspend")
                ? "Unsuspending…"
                : "Unsuspend seller"
              : busy("suspend")
              ? "Suspending…"
              : "Suspend seller"}
          </button>

          <button
            onClick={onRevoke}
            disabled={busy("revoke")}
            className={clsx(
              "rounded-md border px-3 py-1.5 text-sm",
              "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800",
              busy("revoke") && "cursor-wait opacity-60"
            )}
          >
            {busy("revoke") ? "Revoking…" : "Revoke seller access"}
          </button>

          <button
            onClick={onHardDelete}
            disabled={busy("delete")}
            className={clsx(
              "rounded-md border border-rose-200 px-3 py-1.5 text-sm text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-300 dark:hover:bg-rose-950/40",
              busy("delete") && "cursor-wait opacity-60"
            )}
          >
            {busy("delete") ? "Deleting…" : "Hard-delete seller data"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3 text-center dark:border-slate-800">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-semibold text-slate-800 dark:text-slate-100">
        {value}
      </div>
    </div>
  );
}

/** ================= Main: SellersCard ================= */
export default function SellersCard() {
  // ===== query state =====
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const dq = useDebounced(q, 400);

  // ===== data =====
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AdminSellerListResponse | null>(null);

  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;

  const params = useMemo(
    () => ({
      q: dq || undefined,
      sort,
      page,
      limit,
    }),
    [dq, sort, page, limit]
  );

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchAdminSellers(params);
      setData(res);
    } catch (e: any) {
      setError(e?.message || "Failed to load sellers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // reset to page 1 when filters change (except page itself)
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, sort, limit]);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, page]);

  useEffect(() => {
    if (data?.items?.length) {
      const missing = data.items.filter((i) => !i.username);
      if (missing.length) {
        console.warn(
          "Sellers missing username (resolving via /user-profiles/admin/basic):",
          missing.map((m) => m.id)
        );
      }
    }
  }, [data]);

  // Prefetch live totals + basic identities for sellers currently visible
  const visibleIds = useMemo(
    () => (data?.items ? data.items.map((it) => it.id) : []),
    [data?.items]
  );
  const totalsMap = useSellerTotals(visibleIds);
  const basicsMap = useUserBasics(visibleIds);

  // Drawer state
  const [selected, setSelected] = useState<AdminSellerListItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function openSeller(s: AdminSellerListItem) {
    setSelected(s);
    setDrawerOpen(true);
  }

  return (
    <div className="rounded-sm border border-stroke bg-white p-4 dark:border-strokedark dark:bg-boxdark">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
            All Sellers
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {total} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => load()}
            className={clsx(
              "inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm",
              "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            )}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="col-span-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by username, email, or ID…"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring dark:border-slate-700 dark:bg-transparent"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-slate-500">Sort</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as any)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-transparent"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs text-slate-500">Per page</label>
          <select
            value={limit}
            onChange={(e) => setLimit(parseInt(e.target.value, 10))}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-transparent"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] table-auto">
          <thead>
            <tr className="border-y border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-700">
              <th className="px-3 py-2 text-left">Seller</th>
              <th className="px-3 py-2 text-left">Name</th>
              <th className="px-3 py-2 text-left">Phone</th>
              <th className="px-3 py-2 text-left">Email</th>
              <th className="px-3 py-2 text-left">Registered</th>
              <th className="px-3 py-2 text-right">Products</th>
              <th className="px-3 py-2 text-right">Sold</th>
              <th className="px-3 py-2 text-right">Avg Rating</th>
              <th className="px-3 py-2">Flags</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {loading && (
              <tr>
                <td
                  colSpan={10}
                  className="px-3 py-6 text-center text-slate-500"
                >
                  Loading sellers…
                </td>
              </tr>
            )}

            {error && !loading && (
              <tr>
                <td
                  colSpan={10}
                  className="px-3 py-6 text-center text-rose-600"
                >
                  {error}
                </td>
              </tr>
            )}

            {!loading && !error && data?.items?.length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  className="px-3 py-6 text-center text-slate-500"
                >
                  No sellers found.
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              data?.items?.map((it) => {
                const b = basicsMap[it.id];
                const uname = it.username ?? b?.username;
                const fullName =
                  [b?.firstName || "", b?.lastName || ""].join(" ").trim() ||
                  "—";
                const phone = b?.phone || "—";
                const email = it.email || b?.email || "—";

                return (
                  <tr
                    key={it.id}
                    className="border-t border-slate-100 dark:border-slate-800"
                  >
                    <td className="px-3 py-2">
                      <div className="flex flex-col">
                        <button
                          onClick={() => openSeller(it)}
                          className="text-left font-medium text-slate-800 underline-offset-2 hover:underline dark:text-slate-100"
                          title="Open seller drawer"
                        >
                          {uname ? `@${uname.replace(/^@/, "")}` : "—"}
                        </button>
                      </div>
                    </td>

                    <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                      {fullName}
                    </td>

                    <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                      {phone}
                    </td>

                    <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                      {email}
                    </td>

                    <td className="px-3 py-2 text-slate-600 dark:text-slate-400">
                      {formatDate(it.sellerRegisteredAt)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {totalsMap[it.id] ?? it.productCount}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {it.productSoldCount}
                    </td>
                    <td className="px-3 py-2 text-right">{avgRatingOf(it)}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1">
                        {it.isCrownSeller && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                            Crown
                          </span>
                        )}
                        {it.hasVoucher && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            Voucher
                          </span>
                        )}
                        {it.isSuspended && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                            Suspended
                          </span>
                        )}
                        {!it.isCrownSeller &&
                          !it.hasVoucher &&
                          !it.isSuspended && (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openSeller(it)}
                          className="rounded-md border border-slate-200 px-2 py-1 text-xs hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                          title="View seller & products"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          Page {data?.page ?? 1} of {pages}
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className={clsx(
              "rounded-md border px-3 py-1.5 text-sm",
              page <= 1 || loading
                ? "cursor-not-allowed border-slate-200 text-slate-300 dark:border-slate-800 dark:text-slate-600"
                : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            )}
          >
            Prev
          </button>
          <button
            disabled={page >= pages || loading}
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            className={clsx(
              "rounded-md border px-3 py-1.5 text-sm",
              page >= pages || loading
                ? "cursor-not-allowed border-slate-200 text-slate-300 dark:border-slate-800 dark:text-slate-600"
                : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            )}
          >
            Next
          </button>
        </div>
      </div>

      {/* Drawer */}
      <SellerDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        seller={selected}
        onDidMutate={() => load()}
        basic={selected ? basicsMap[selected.id] : undefined}
      />
    </div>
  );
}
