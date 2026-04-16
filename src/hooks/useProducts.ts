"use client";
import { useState, useEffect, useCallback } from "react";
import { apiCall } from "@/lib/axios";

// TODO RA-33 & RA-34: set USE_MOCK = false setelah BE ready
const USE_MOCK = false;

// ============================================================
// TYPES
// ============================================================

export type ProductStatus  = "active" | "archived";
export type DateRangePreset = "7d" | "30d" | "90d" | "custom";

export interface AdminProduct {
  _id:         string;
  name:        string;
  image:       string;
  brand:       string;
  seller:      string;
  category:    string;
  status:      ProductStatus;
  price:       number;
  stock:       number;
  lastUpdated: string | number;
}

export interface ProductFilters {
  search:     string;
  status:     ProductStatus | "all";
  datePreset: DateRangePreset;
  dateFrom:   string;
  dateTo:     string;
  page:       number;
  limit:      number;
}

export interface UseProductsReturn {
  products:         AdminProduct[];
  total:            number;
  isLoading:        boolean;
  error:            string | null;
  filters:          ProductFilters;
  setSearch:        (v: string) => void;
  setStatus:        (v: ProductStatus | "all") => void;
  setDatePreset:    (preset: DateRangePreset, from?: string, to?: string) => void;
  setPage:          (v: number) => void;
  updateVisibility: (id: string, status: ProductStatus) => Promise<void>;
  refresh:          () => void;
}

// ============================================================
// HELPERS
// ============================================================

export function parseLastUpdated(value: string | number): Date {
  if (typeof value === "number") return new Date(value);
  const d = new Date(value);
  return isNaN(d.getTime()) ? new Date() : d;
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

export function presetToRange(preset: DateRangePreset): { from: string; to: string } {
  const today = new Date().toISOString().split("T")[0];
  switch (preset) {
    case "7d":  return { from: daysAgo(7),  to: today };
    case "30d": return { from: daysAgo(30), to: today };
    case "90d": return { from: daysAgo(90), to: today };
    default:    return { from: "",          to: ""    };
  }
}

export const PRESET_LABELS: Record<DateRangePreset, string> = {
  "7d":     "Last 7 days",
  "30d":    "Last 30 days",
  "90d":    "Last 90 days",
  "custom": "Custom range",
};

// ============================================================
// MOCK DATA — hapus setelah BE ready (RA-33)
// ============================================================

const MOCK_PRODUCTS: AdminProduct[] = [
  { _id: "4589626263562365D", name: "Jam Tangan Pria Rare Finds Lombok",   image: "/images/product/product-01.jpg", brand: "Alexandre Christie", seller: "kakekjeremy",   category: "Fashion Pria > Aksesoris", status: "archived", price: 500000,   stock: 1,  lastUpdated: new Date(Date.now() - 86400000).toISOString()  },
  { _id: "7823461239874562A", name: "Piring Ayam Luxurious Brand Edition", image: "/images/product/product-02.jpg", brand: "Balenciaga",         seller: "nenekaliyah",   category: "Perlengkapan Rumah",       status: "active",   price: 50000000, stock: 2,  lastUpdated: new Date(Date.now() - 172800000).toISOString() },
  { _id: "1122334455667788B", name: "Sepatu Lari Nike Air Max 90",         image: "/images/product/product-03.jpg", brand: "Nike",               seller: "jessicawijaya", category: "Fashion > Sepatu",         status: "active",   price: 1800000,  stock: 5,  lastUpdated: new Date(Date.now() - 259200000).toISOString() },
  { _id: "9988776655443322C", name: "Tas Selempang Kulit Asli",            image: "/images/product/product-04.jpg", brand: "Coach",              seller: "budiprasetyo",  category: "Fashion Wanita > Tas",     status: "archived", price: 3200000,  stock: 0,  lastUpdated: new Date(Date.now() - 345600000).toISOString() },
  { _id: "5544332211009988D", name: "Kemeja Flanel Premium Uniqlo",        image: "/images/product/product-05.jpg", brand: "Uniqlo",             seller: "kakekjeremy",   category: "Fashion Pria > Atasan",    status: "active",   price: 299000,   stock: 12, lastUpdated: new Date(Date.now() - 432000000).toISOString() },
  { _id: "6677889900112233E", name: "Celana Jogger Adidas Originals",      image: "/images/product/product-01.jpg", brand: "Adidas",             seller: "nenekaliyah",   category: "Fashion > Celana",         status: "active",   price: 650000,   stock: 3,  lastUpdated: new Date(Date.now() - 518400000).toISOString() },
  { _id: "3344556677889900F", name: "Dress Vintage 90s",                   image: "/images/product/product-02.jpg", brand: "Zara",               seller: "jessicawijaya", category: "Fashion Wanita > Dress",   status: "archived", price: 450000,   stock: 1,  lastUpdated: new Date(Date.now() - 604800000).toISOString() },
  { _id: "1100998877665544G", name: "Kacamata Hitam Rayban Wayfarer",      image: "/images/product/product-03.jpg", brand: "Ray-Ban",            seller: "budiprasetyo",  category: "Aksesoris > Kacamata",     status: "active",   price: 1500000,  stock: 2,  lastUpdated: new Date(Date.now() - 691200000).toISOString() },
];

// ============================================================
// API FUNCTIONS
// ============================================================

async function fetchProducts(filters: ProductFilters): Promise<{ data: AdminProduct[]; total: number }> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 400));

    const range = presetToRange(filters.datePreset);
    const from  = filters.datePreset === "custom" ? filters.dateFrom : range.from;
    const to    = filters.datePreset === "custom" ? filters.dateTo   : range.to;

    let result = [...MOCK_PRODUCTS];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.seller.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    }
    if (filters.status !== "all") result = result.filter((p) => p.status === filters.status);
    if (from) result = result.filter((p) => parseLastUpdated(p.lastUpdated).getTime() >= new Date(from).getTime());
    if (to)   result = result.filter((p) => parseLastUpdated(p.lastUpdated).getTime() <= new Date(to).getTime() + 86400000);

    const total = result.length;
    const start = (filters.page - 1) * filters.limit;
    return { data: result.slice(start, start + filters.limit), total };
  }

  // ── REAL API (RA-33) ────────────────────────────────────
  const range = presetToRange(filters.datePreset);
  const from  = filters.datePreset === "custom" ? filters.dateFrom : range.from;
  const to    = filters.datePreset === "custom" ? filters.dateTo   : range.to;

  const params: Record<string, string | number> = {
    page:  filters.page,
    limit: filters.limit,
  };
  if (filters.search)           params.search   = filters.search;
  if (filters.status !== "all") params.status   = filters.status;
  if (from)                     params.dateFrom = from;
  if (to)                       params.dateTo   = to;

  const res = await apiCall.get("/admin/catalogue/products", { params })
  return { data: res.data.data, total: res.data.total };
}

async function patchVisibility(id: string, status: ProductStatus): Promise<void> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    const p = MOCK_PRODUCTS.find((p) => p._id === id);
    if (p) p.status = status;
    return;
  }

  // ── REAL API (RA-34) ────────────────────────────────────
  await apiCall.patch(`/admin/catalogue/products/${id}/visibility`, { status });
}

// ============================================================
// HOOK
// ============================================================

const DEFAULT_FILTERS: ProductFilters = {
  search:     "",
  status:     "all",
  datePreset: "7d",
  dateFrom:   "",
  dateTo:     "",
  page:       1,
  limit:      7,
};

export function useProducts(): UseProductsReturn {
  const [filters, setFilters]           = useState<ProductFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebounced] = useState("");
  const [products, setProducts]         = useState<AdminProduct[]>([]);
  const [total, setTotal]               = useState(0);
  const [isLoading, setIsLoading]       = useState(false);
  const [error, setError]               = useState<string | null>(null);
  const [refreshKey, setRefreshKey]     = useState(0);

  // Debounce search 300ms
  useEffect(() => {
    const t = setTimeout(() => setDebounced(filters.search), 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  // Fetch
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchProducts({ ...filters, search: debouncedSearch })
      .then(({ data, total }) => { if (!cancelled) { setProducts(data); setTotal(total); } })
      .catch((err: unknown) => {
        console.error("[useProducts] Fetch failed:", err);
        if (!cancelled) setError(err instanceof Error ? err.message : "Gagal memuat produk");
      })
      .finally(()             => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [debouncedSearch, filters.status, filters.datePreset, filters.dateFrom, filters.dateTo, filters.page, refreshKey]);

  const setSearch     = useCallback((v: string)                => setFilters((f) => ({ ...f, search: v, page: 1 })), []);
  const setStatus     = useCallback((v: ProductStatus | "all") => setFilters((f) => ({ ...f, status: v, page: 1 })), []);
  const setDatePreset = useCallback((preset: DateRangePreset, from = "", to = "") =>
    setFilters((f) => ({ ...f, datePreset: preset, dateFrom: from, dateTo: to, page: 1 })), []);
  const setPage       = useCallback((v: number)                => setFilters((f) => ({ ...f, page: v })), []);

  const updateVisibility = useCallback(async (id: string, status: ProductStatus) => {
    await patchVisibility(id, status);
    setRefreshKey((k) => k + 1);
  }, []);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return { products, total, isLoading, error, filters, setSearch, setStatus, setDatePreset, setPage, updateVisibility, refresh };
}