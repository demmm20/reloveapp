// src/pages/admin/AdminProductsPage.tsx
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { Link } from "react-router-dom";
import Button from "../../components/ui/button/Button";
import { httpGet, httpDelete } from "../../lib/http";

/* ================== Types ================== */
export type ApiProductCard = {
  _id: string;
  name: string;
  price: number;
  finalPrice: number;
  discountPercent?: number;
  stock: number;
  imageUrl?: string;
  sellerId: string;
  categoryId: string;
  brandId: string;
  createdAt: string;
  updatedAt: string;
  isRelax?: boolean;
  relaxStatus?: "active" | "inactive" | "completed";
};

export type CardsResponse = {
  data: ApiProductCard[];
  pagination: { nextCursor?: string; hasMore: boolean; total: number };
};

type ApiProductDetail = {
  _id: string;
  name: string;
  price: number;
  finalPrice: number;
  discountPercent?: number;
  stock: number;
  imageUrls: string[];
  videoUrl?: string;
  description?: string;
  categoryId: string;
  brandId: string;
  sellerId: string;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
  // filled client-side after we fetch profile
  sellerUsername?: string;
};

type PublicUserProfile = { username: string };
type BasicUser = { id: string; username: string | null };

/* ============== Helpers ============== */
const fmtMoney = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

const fmtDate = (value?: string | number | Date) => {
  if (value == null) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}

/* ============== Filter Dropdown (placeholder) ============== */
const FilterDropdown: React.FC<{
  showFilter: boolean;
  setShowFilter: (b: boolean) => void;
}> = ({ showFilter, setShowFilter }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setShowFilter(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [setShowFilter]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setShowFilter(!showFilter)}
        className="shadow-theme-xs flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 sm:w-auto sm:min-w-[100px] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
      >
        {/* icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M14.6537 5.90414C14.6537 4.48433 13.5027 3.33331 12.0829 3.33331C10.6631 3.33331 9.51206 4.48433 9.51204 5.90415M14.6537 5.90414C14.6537 7.32398 13.5027 8.47498 12.0829 8.47498C10.663 8.47498 9.51204 7.32398 9.51204 5.90415M14.6537 5.90414L17.7087 5.90411M9.51204 5.90415L2.29199 5.90411M5.34694 14.0958C5.34694 12.676 6.49794 11.525 7.91777 11.525C9.33761 11.525 10.4886 12.676 10.4886 14.0958M5.34694 14.0958C5.34694 15.5156 6.49794 16.6666 7.91778 16.6666C9.33761 16.6666 10.4886 15.5156 10.4886 14.0958M5.34694 14.0958L2.29199 14.0958M10.4886 14.0958L17.7087 14.0958"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Filter
      </button>
      {showFilter && (
        <div className="absolute right-0 z-10 mt-2 w-56 rounded-lg border border-gray-200 bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-5">
            <label className="mb-2 block text-xs font-medium text-gray-700 dark:text-gray-300">
              Category
            </label>
            <input
              disabled
              type="text"
              placeholder="Search category…"
              className="dark:bg-dark-900 shadow-theme-xs h-10 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:ring-brand-500/10 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
            />
          </div>
          <div className="mb-5">
            <label className="mb-2 block text-xs font-medium text-gray-700 dark:text-gray-300">
              Brand
            </label>
            <input
              disabled
              type="text"
              placeholder="Search brand…"
              className="dark:bg-dark-900 shadow-theme-xs h-10 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:ring-brand-500/10 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
            />
          </div>
          <button className="bg-brand-500 hover:bg-brand-600 h-10 w-full rounded-lg px-3 py-2 text-sm font-medium text-white">
            Apply
          </button>
        </div>
      )}
    </div>
  );
};

/* ============== Main page ============== */
const LIMIT_PER_REQUEST = 50;
type SortKey = "name" | "price" | "createdAt";
type TabKey = "all" | "regular" | "relax";

const AdminProductsPage: React.FC = () => {
  const [tab, setTab] = useState<TabKey>("all");
  const [items, setItems] = useState<ApiProductCard[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 350);

  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [asc, setAsc] = useState(true);

  const [selected, setSelected] = useState<string[]>([]);
  const [showFilter, setShowFilter] = useState(false);

  // background hydration control
  const hydratingRef = useRef(false);
  const abortHydrationRef = useRef(false);

  // cache: sellerId -> username
  const [sellerNamesById, setSellerNamesById] = useState<
    Record<string, string | null>
  >({});
  const sellerNamesRef = useRef<Record<string, string | null>>({});
  useEffect(() => {
    sellerNamesRef.current = sellerNamesById;
  }, [sellerNamesById]);

  /* ---------- Modal state ---------- */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<"media" | "details">("media");
  const [modalId, setModalId] = useState<string | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalErr, setModalErr] = useState<string | null>(null);
  const [modalData, setModalData] = useState<ApiProductDetail | null>(null);
  const [mediaIndex, setMediaIndex] = useState(0);

  const sortBy = (key: SortKey) => {
    setAsc((prevAsc) => (sortKey === key ? !prevAsc : true));
    setSortKey(key);
  };

  /* ---------- Background stock hydrator ---------- */
  const hydrateStocksFromDetail = useCallback(
    async (list: ApiProductCard[]) => {
      const VERIFY_ZERO = true;
      const ids = list
        .filter(
          (p) =>
            p.stock == null ||
            (VERIFY_ZERO &&
              Number.isFinite(Number(p.stock)) &&
              Number(p.stock) === 0)
        )
        .map((p) => p._id);

      if (!ids.length || hydratingRef.current) return;

      hydratingRef.current = true;
      abortHydrationRef.current = false;

      const updates: Record<string, number> = {};
      const CONCURRENCY = 6;
      let cursor = 0;

      async function worker() {
        while (cursor < ids.length && !abortHydrationRef.current) {
          const id = ids[cursor++];
          try {
            const d = await httpGet<ApiProductDetail>(`/products/${id}`);
            if (abortHydrationRef.current) return;
            const sRaw =
              (d as any).stock ??
              (d as any).availableStock ??
              (d as any).remainingStock ??
              0;
            const s = Number.isFinite(Number(sRaw)) ? Number(sRaw) : 0;
            updates[id] = s;
          } catch {
            // ignore and continue
          }
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, ids.length) }, () =>
          worker()
        )
      );

      if (!abortHydrationRef.current) {
        setItems((prev) =>
          prev.map((p) =>
            updates[p._id] !== undefined ? { ...p, stock: updates[p._id] } : p
          )
        );
      }

      hydratingRef.current = false;
    },
    []
  );

  /* ---------- Batch seller username hydrator ---------- */
  const hydrateSellerUsernames = useCallback(async (ids: string[]) => {
    const uniq = Array.from(new Set(ids.filter(Boolean)));
    const missing = uniq.filter((id) => !(id in sellerNamesRef.current));
    if (!missing.length) return;
    try {
      const qs = new URLSearchParams();
      // controller expects ?ids=... multiple
      for (const id of missing) qs.append("ids", id);
      // NOTE: DO NOT prefix with /api here; your http wrapper already does it
      const rows = await httpGet<BasicUser[]>(
        `/user-profiles/admin/basic?${qs.toString()}`
      );
      setSellerNamesById((prev) => {
        const next = { ...prev };
        for (const r of rows) next[r.id] = r.username ?? null;
        return next;
      });
    } catch {
      // swallow; will fallback to single fetch later
    }
  }, []);

  /* ---------- Load all (cursor-paginated) ---------- */
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    // cancel any previous hydration pass
    abortHydrationRef.current = true;

    try {
      const all: ApiProductCard[] = [];
      let nextCursor: string | undefined = undefined;
      let totalFromApi = 0;

      do {
        const q = new URLSearchParams();
        q.set("includeSeller", "true");
        q.set("limit", String(LIMIT_PER_REQUEST));
        if (debouncedSearch.trim()) q.set("search", debouncedSearch.trim());
        q.set("sortBy", sortKey === "price" ? "finalPrice" : sortKey);
        q.set("sortOrder", asc ? "asc" : "desc");
        if (tab === "regular") q.set("normalOnly", "true");
        if (tab === "relax") q.set("relaxOnly", "true");
        if (nextCursor) q.set("cursor", nextCursor);

        const res = await httpGet<CardsResponse>(
          `/products/cards?${q.toString()}`
        );

        if (Array.isArray(res.data)) all.push(...res.data);
        if (!totalFromApi) totalFromApi = res.pagination?.total || 0;
        nextCursor = res.pagination?.nextCursor;
      } while (nextCursor);

      setItems(all);
      setTotal(totalFromApi || all.length);
      setSelected([]);

      // batch username fetch
      hydrateSellerUsernames(all.map((p) => p.sellerId));

      // start a fresh hydration pass for stocks
      abortHydrationRef.current = false;
      hydrateStocksFromDetail(all);
    } catch (e: any) {
      setError(e?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [
    asc,
    debouncedSearch,
    sortKey,
    tab,
    hydrateStocksFromDetail,
    hydrateSellerUsernames,
  ]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    return () => {
      abortHydrationRef.current = true;
    };
  }, []);

  const toggleSelect = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const isAllSelected =
    items.length > 0 && items.every((i) => selected.includes(i._id));
  const toggleAll = () =>
    setSelected(isAllSelected ? [] : items.map((i) => i._id));

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this product?")) return;
    try {
      await httpDelete(`/products/${id}/purge`);
      await loadAll();
    } catch (e: any) {
      alert(e?.message || "Delete failed");
    }
  };

  /* ---------- Open modal + fetch detail + seller username ---------- */
  const openModal = async (id: string, tab: "media" | "details") => {
    setModalOpen(true);
    setModalTab(tab);
    setModalId(id);
    setModalLoading(true);
    setModalErr(null);
    setModalData(null);
    setMediaIndex(0);
    try {
      // 1) product detail
      const detail = await httpGet<ApiProductDetail>(`/products/${id}`);

      // 2) seller username: use cache first, fallback to single fetch (NO /api prefix)
      let sellerUsername = sellerNamesRef.current[detail.sellerId] ?? "";
      if (!sellerUsername) {
        try {
          const prof = await httpGet<PublicUserProfile>(
            `/user-profiles/${detail.sellerId}`
          );
          sellerUsername = prof?.username || "";
          setSellerNamesById((prev) => ({
            ...prev,
            [detail.sellerId]: sellerUsername || null,
          }));
        } catch {
          sellerUsername = "";
        }
      }

      // 3) set modal data
      setModalData({ ...detail, sellerUsername });

      // reflect any stock change back to the table immediately
      setItems((prev) =>
        prev.map((it) =>
          it._id === id ? { ...it, stock: Number(detail.stock ?? 0) } : it
        )
      );
    } catch (e: any) {
      setModalErr(e?.message || "Failed to fetch product detail");
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalId(null);
    setModalData(null);
    setModalErr(null);
    setMediaIndex(0);
  };

  const tableRows = useMemo(
    () =>
      items.map((p) => {
        const sRaw =
          (p as any).stock ??
          (p as any).availableStock ??
          (p as any).remainingStock ??
          0;
        const s = Number.isFinite(Number(sRaw)) ? Number(sRaw) : 0;

        return {
          id: p._id,
          sellerId: p.sellerId,
          name: p.name,
          image: p.imageUrl || "/images/product/product-01.jpg",
          type: p.isRelax ? "Relax" : "Regular",
          brand: p.brandId,
          priceLabel: fmtMoney(p.finalPrice ?? p.price),
          stock: s,
          createdAtLabel: fmtDate(p.createdAt || p.updatedAt),
          createdAtIso: p.createdAt || p.updatedAt,
          relaxStatus: p.relaxStatus,
        };
      }),
    [items]
  );

  const columnsCount = 9; // checkbox + product + seller + type + brand + price + stock + created + action

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center dark:border-gray-800">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Products
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Click a product to view its media. “View More” opens details in a
            modal.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="inline-flex rounded-lg border border-gray-200 p-0.5 dark:border-gray-800">
            <button
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                tab === "all"
                  ? "bg-brand-500 text-white"
                  : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
              }`}
              onClick={() => setTab("all")}
            >
              All
            </button>
            <button
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                tab === "regular"
                  ? "bg-brand-500 text-white"
                  : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
              }`}
              onClick={() => setTab("regular")}
            >
              Regular
            </button>
            <button
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                tab === "relax"
                  ? "bg-brand-500 text-white"
                  : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
              }`}
              onClick={() => setTab("relax")}
            >
              Relax
            </button>
          </div>

          <Button variant="outline" onClick={loadAll}>
            Refresh
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M16.667 13.3333V15.4166C16.667 16.1069 16.1074 16.6666 15.417 16.6666H4.58295C3.89259 16.6666 3.33295 16.1069 3.33295 15.4166V13.3333M10.0013 13.3333L10.0013 3.33325M6.14547 9.47942L9.99951 13.331L13.8538 9.47942"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
          <Link
            to="/add-product"
            className="bg-brand-500 shadow-sm hover inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M5 10.0002H15.0006M10.0002 5V15.0006"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Add Product
          </Link>
        </div>
      </div>

      {/* Search / Filter */}
      <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
        <div className="flex gap-3 sm:justify-between">
          <div className="relative flex-1 sm:flex-auto">
            <span className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-500 dark:text-gray-400">
              <svg
                className="fill-current"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M3.04199 9.37336937363C3.04199 5.87693 5.87735 3.04199 9.37533 3.04199C12.8733 3.04199 15.7087 5.87693 15.7087 9.37363C15.7087 12.8703 12.8733 15.7053 9.37533 15.7053C5.87735 15.7053 3.04199 12.8703 3.04199 9.37363ZM9.37533 1.54199C5.04926 1.54199 1.54199 5.04817 1.54199 9.37363C1.54199 13.6991 5.04926 17.2053 9.37533 17.2053C11.2676 17.2053 13.0032 16.5344 14.3572 15.4176L17.1773 18.238C17.4702 18.5309 17.945 18.5309 18.2379 18.238C18.5308 17.9451 18.5309 17.4703 18.238 17.1773L15.4182 14.3573C16.5367 13.0033 17.2087 11.2669 17.2087 9.37363C17.2087 5.04817 13.7014 1.54199 9.37533 1.54199Z"
                />
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="shadow-sm focus:border-brand-300 focus:ring-brand-500/10 dark:focus:border-brand-800 h-11 w-full rounded-lg border border-gray-300 bg-transparent py-2.5 pr-4 pl-11 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-none sm:w-[300px] sm:min-w-[300px] dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30"
            />
          </div>
          <FilterDropdown
            showFilter={showFilter}
            setShowFilter={setShowFilter}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              <th className="lg:w-14 px-5 py-4 text-left whitespace-nowrap">
                <label className="cursor-pointer text-sm font-medium text-gray-700 select-none dark:text-gray-400">
                  <input
                    type="checkbox"
                    className="sr-only"
                    onChange={toggleAll}
                    checked={isAllSelected}
                  />
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-sm border-[1.25px] ${
                      isAllSelected
                        ? "border-brand-500 bg-brand-500"
                        : "bg-transparent border-gray-300 dark:border-gray-700"
                    }`}
                  >
                    <span className={isAllSelected ? "" : "opacity-0"}>
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M10 3L4.5 8.5L2 6"
                          stroke="white"
                          strokeWidth="1.6666"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </span>
                </label>
              </th>
              <th
                onClick={() => sortBy("name")}
                className="cursor-pointer px-5 whitespace-nowrap py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
              >
                <div className="flex items-center gap-3">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Products
                  </p>
                  <span className="flex flex-col gap-0.5">
                    <svg
                      className={
                        sortKey === "name" && asc
                          ? "text-gray-500"
                          : "text-gray-300"
                      }
                      width="8"
                      height="5"
                      viewBox="0 0 8 5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.40962 0.585167C4.21057 0.300808 3.78943 0.300807 3.59038 0.585166L1.05071 4.21327C0.81874 4.54466 1.05582 5 1.46033 5H6.53967C6.94418 5 7.18126 4.54466 6.94929 4.21327L4.40962 0.585167Z"
                        fill="currentColor"
                      />
                    </svg>
                    <svg
                      className={
                        sortKey === "name" && !asc
                          ? "text-gray-500"
                          : "text-gray-300"
                      }
                      width="8"
                      height="5"
                      viewBox="0 0 8 5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.40962 4.41483C4.21057 4.69919 3.78943 4.69919 3.59038 4.41483L1.05071 0.786732C0.81874 0.455343 1.05582 0 1.46033 0H6.53967C6.94418 0 7.18126 0.455342 6.94929 0.786731L4.40962 4.41483Z"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                </div>
              </th>
              <th className="px-5 py-4 whitespace-nowrap text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                Seller
              </th>
              <th className="px-5 py-4 whitespace-nowrap text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                Type
              </th>
              <th className="px-5 py-4 whitespace-nowrap text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                Brand
              </th>
              <th
                onClick={() => sortBy("price")}
                className="cursor-pointer px-5 whitespace-nowrap py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
              >
                <div className="flex items-center gap-3">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Price
                  </p>
                  <span className="flex flex-col gap-0.5">
                    <svg
                      className={
                        sortKey === "price" && asc
                          ? "text-gray-500"
                          : "text-gray-300"
                      }
                      width="8"
                      height="5"
                      viewBox="0 0 8 5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.40962 0.585167C4.21057 0.300808 3.78943 0.300807 3.59038 0.585166L1.05071 4.21327C0.81874 4.54466 1.05582 5 1.46033 5H6.53967C6.94418 5 7.18126 4.54466 6.94929 4.21327L4.40962 0.585167Z"
                        fill="currentColor"
                      />
                    </svg>
                    <svg
                      className={
                        sortKey === "price" && !asc
                          ? "text-gray-500"
                          : "text-gray-300"
                      }
                      width="8"
                      height="5"
                      viewBox="0 0 8 5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.40962 4.41483C4.21057 4.69919 3.78943 4.69919 3.59038 4.41483L1.05071 0.786732C0.81874 0.455343 1.05582 0 1.46033 0H6.53967C6.94418 0 7.18126 0.455342 6.94929 0.786731L4.40962 4.41483Z"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                </div>
              </th>
              <th className="px-5 py-4 whitespace-nowrap text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                Stock
              </th>
              <th
                onClick={() => sortBy("createdAt")}
                className="cursor-pointer px-5 py-4 whitespace-nowrap text-left text-xs font-medium text-gray-500 dark:text-gray-400"
              >
                <div className="flex items-center gap-3">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Created At
                  </p>
                  <span className="flex flex-col gap-0.5">
                    <svg
                      className={
                        sortKey === "createdAt" && asc
                          ? "text-gray-500"
                          : "text-gray-300"
                      }
                      width="8"
                      height="5"
                      viewBox="0 0 8 5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.40962 0.585167C4.21057 0.300808 3.78943 0.300807 3.59038 0.585166L1.05071 4.21327C0.81874 4.54466 1.05582 5 1.46033 5H6.53967C6.94418 5 7.18126 4.54466 6.94929 4.21327L4.40962 0.585167Z"
                        fill="currentColor"
                      />
                    </svg>
                    <svg
                      className={
                        sortKey === "createdAt" && !asc
                          ? "text-gray-500"
                          : "text-gray-300"
                      }
                      width="8"
                      height="5"
                      viewBox="0 0 8 5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.40962 4.41483C4.21057 4.69919 3.78943 4.69919 3.59038 4.41483L1.05071 0.786732C0.81874 0.455343 1.05582 0 1.46033 0H6.53967C6.94418 0 7.18126 0.455342 6.94929 0.786731L4.40962 4.41483Z"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                </div>
              </th>
              <th className="px-5 py-4 whitespace-nowrap text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-x divide-y divide-gray-200 dark:divide-gray-800">
            {loading && (
              <tr>
                <td
                  colSpan={columnsCount}
                  className="px-5 py-6 text-center text-sm text-gray-500 dark:text-gray-400"
                >
                  Loading…
                </td>
              </tr>
            )}

            {!loading && error && (
              <tr>
                <td
                  colSpan={columnsCount}
                  className="px-5 py-6 text-center text-sm text-red-600 dark:text-red-400"
                >
                  {error}
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              tableRows.map((row) => {
                const sellerUsername = sellerNamesById[row.sellerId] ?? "";
                return (
                  <tr
                    key={row.id}
                    className="hover:bg-gray-50/50 dark:hover:bg-white/[0.03]"
                  >
                    {/* checkbox */}
                    <td className="px-5 py-4">
                      <label className="cursor-pointer text-sm font-medium text-gray-700 select-none dark:text-gray-400">
                        <input
                          type="checkbox"
                          className="sr-only"
                          onChange={() => toggleSelect(row.id)}
                          checked={selected.includes(row.id)}
                        />
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-sm border-[1.25px] ${
                            selected.includes(row.id)
                              ? "border-brand-500 bg-brand-500"
                              : "bg-transparent border-gray-300 dark:border-gray-700"
                          }`}
                        >
                          <span
                            className={
                              selected.includes(row.id) ? "" : "opacity-0"
                            }
                          >
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 12 12"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M10 3L4.5 8.5L2 6"
                                stroke="white"
                                strokeWidth="1.6666"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        </span>
                      </label>
                    </td>

                    {/* product cell */}
                    <td
                      className="px-5 py-4 min-w-[280px] cursor-pointer"
                      onClick={() => openModal(row.id, "media")}
                      title="Click to preview media"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                          <img
                            src={row.image}
                            alt={row.name}
                            className="h-12 w-12 object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            {row.name}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {row.createdAtLabel}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* seller */}
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {sellerUsername ? (
                        <Link
                          to={`/u/${sellerUsername}`}
                          className="text-brand-600 hover:underline dark:text-brand-400"
                          title={`@${sellerUsername}`}
                        >
                          @{sellerUsername}
                        </Link>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>

                    {/* type */}
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {row.type}
                      {row.relaxStatus ? (
                        <span className="ml-2 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                          {row.relaxStatus}
                        </span>
                      ) : null}
                    </td>

                    {/* brand */}
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {row.brand || "—"}
                    </td>

                    {/* price */}
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {row.priceLabel}
                    </td>

                    {/* stock */}
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {row.stock}
                    </td>

                    {/* created at */}
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {row.createdAtLabel}
                    </td>

                    {/* actions */}
                    <td className="px-5 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openModal(row.id, "details")}
                          className="rounded-md border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-white/5"
                        >
                          View More
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id)}
                          className="rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50 dark:border-red-900/40 dark:text-red-300 dark:hover:bg-red-900/20"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

            {!loading && !error && tableRows.length === 0 && (
              <tr>
                <td
                  colSpan={columnsCount}
                  className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                >
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer (simple counter) */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-gray-800">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {loading ? "Loading…" : `${tableRows.length} / ${total} items`}
        </div>
        <div className="text-xs text-gray-400">
          Tip: Click product cell to open media preview.
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeModal}
            aria-hidden
          />
          <div className="absolute inset-0 grid place-items-center p-4">
            <div className="w-full max-w-3xl rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
              {/* modal header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <button
                    className={`px-3 py-1.5 text-sm rounded-md ${
                      modalTab === "media"
                        ? "bg-brand-500 text-white"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                    }`}
                    onClick={() => setModalTab("media")}
                  >
                    Media
                  </button>
                  <button
                    className={`px-3 py-1.5 text-sm rounded-md ${
                      modalTab === "details"
                        ? "bg-brand-500 text-white"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                    }`}
                    onClick={() => setModalTab("details")}
                  >
                    Details
                  </button>
                </div>
                <button
                  className="rounded-md border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-white/5"
                  onClick={closeModal}
                >
                  Close
                </button>
              </div>

              {/* modal body */}
              <div className="p-4">
                {modalLoading && (
                  <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                    Loading…
                  </div>
                )}
                {modalErr && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-200">
                    {modalErr}
                  </div>
                )}

                {!modalLoading &&
                  !modalErr &&
                  modalData &&
                  modalTab === "media" && (
                    <div className="flex flex-col items-center gap-3">
                      {modalData.imageUrls && modalData.imageUrls.length > 0 ? (
                        <>
                          <div className="w-full overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
                            <img
                              src={modalData.imageUrls[mediaIndex]}
                              alt={`${modalData.name} #${mediaIndex + 1}`}
                              className="max-h-[60vh] w-full object-contain bg-gray-50 dark:bg-gray-800"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              className="rounded-md border border-gray-200 px-3 py-1 text-xs hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-white/5"
                              disabled={mediaIndex <= 0}
                              onClick={() =>
                                setMediaIndex((i) => Math.max(0, i - 1))
                              }
                            >
                              Prev
                            </button>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {mediaIndex + 1} / {modalData.imageUrls.length}
                            </span>
                            <button
                              className="rounded-md border border-gray-200 px-3 py-1 text-xs hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-white/5"
                              disabled={
                                mediaIndex >= modalData.imageUrls.length - 1
                              }
                              onClick={() =>
                                setMediaIndex((i) =>
                                  Math.min(
                                    modalData.imageUrls.length - 1,
                                    i + 1
                                  )
                                )
                              }
                            >
                              Next
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="py-10 text-sm text-gray-500 dark:text-gray-400">
                          No images.
                        </div>
                      )}
                    </div>
                  )}

                {!modalLoading &&
                  !modalErr &&
                  modalData &&
                  modalTab === "details" && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Name
                        </div>
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {modalData.name}
                        </div>
                      </div>
                      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Price
                        </div>
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {fmtMoney(modalData.finalPrice ?? modalData.price)}
                        </div>
                      </div>
                      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Stock
                        </div>
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {Number(modalData.stock ?? 0)}
                        </div>
                      </div>
                      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Seller
                        </div>
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {modalData.sellerUsername ? (
                            <Link
                              to={`/u/${modalData.sellerUsername}`}
                              className="text-brand-600 hover:underline dark:text-brand-400"
                            >
                              @{modalData.sellerUsername}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </div>
                      </div>

                      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Category ID
                        </div>
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {modalData.categoryId || "—"}
                        </div>
                      </div>
                      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Brand ID
                        </div>
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {modalData.brandId || "—"}
                        </div>
                      </div>

                      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Created
                        </div>
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {fmtDate(modalData.createdAt)}
                        </div>
                      </div>
                      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Updated
                        </div>
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {fmtDate(modalData.updatedAt)}
                        </div>
                      </div>

                      <div className="sm:col-span-2 rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Description
                        </div>
                        <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                          {modalData.description || "—"}
                        </div>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
