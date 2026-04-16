"use client";
import { useState, useEffect, useCallback } from "react";
import { apiCall } from "@/lib/axios";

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
// API FUNCTIONS
// ============================================================

// // Placeholder image fallback
// const PLACEHOLDER_IMAGE = "/images/placeholder.png";

async function fetchProducts(filters: ProductFilters): Promise<{ data: AdminProduct[]; total: number }> {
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

  const res = await apiCall.get("/admin/catalogue/products", { params });
  const result = res.data.data;

  // Normalisasi: pastikan image selalu string (fallback ke placeholder)
  return {
    data: result.data.map((p: any) => ({
      ...p,
      image: p.image, //|| PLACEHOLDER_IMAGE, // Jika image bisa null/undefined, aktifkan fallback
    })),
    total: result.total,
  };
}

async function patchVisibility(id: string, status: ProductStatus): Promise<void> {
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
      .finally(() => { if (!cancelled) setIsLoading(false); });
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