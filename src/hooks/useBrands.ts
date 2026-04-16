"use client";
import { useState, useEffect, useCallback } from "react";
import { apiCall } from "@/lib/axios";
import {
  Brand,
  BrandFilters,
  BrandsResponse,
  UseBrandsReturn,
} from "@/types/Brand";

// ============================================================
// API FUNCTIONS
// ============================================================

async function fetchBrands(filters: BrandFilters): Promise<BrandsResponse> {
  const params: Record<string, string | number> = {
    page:  filters.page,
    limit: filters.limit,
  };
  if (filters.search) params.search = filters.search;

  const res = await apiCall.get("/brands/admin", { params });
  return res.data as BrandsResponse;
}

/**
 * Disable brand → PATCH /brands/admin/:id  { isActive: false }
 * Enable brand  → PATCH /brands/admin/:id/restore
 */
async function patchBrandActive(id: string, activate: boolean): Promise<void> {
  if (activate) {
    await apiCall.patch(`/brands/admin/${id}/restore`);
  } else {
    await apiCall.patch(`/brands/admin/${id}`, { status: "archived" });
  }
}

// ============================================================
// HOOK
// ============================================================

const DEFAULT_FILTERS: BrandFilters = {
  search: "",
  page:   1,
  limit:  10,
};

export function useBrands(): UseBrandsReturn {
  const [filters, setFilters]           = useState<BrandFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebounced] = useState("");
  const [brands, setBrands]             = useState<Brand[]>([]);
  const [total, setTotal]               = useState(0);
  const [totalPages, setTotalPages]     = useState(0);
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

    fetchBrands({ ...filters, search: debouncedSearch })
      .then(({ items, total, totalPages }) => {
        if (!cancelled) {
          setBrands(items);
          setTotal(total);
          setTotalPages(totalPages);
        }
      })
      .catch((err: unknown) => {
        console.error("[useBrands] Fetch failed:", err);
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Gagal memuat brands");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filters.page, filters.limit, refreshKey]);

  const setSearch = useCallback((v: string) =>
    setFilters((f) => ({ ...f, search: v, page: 1 })), []);

  const setPage = useCallback((v: number) =>
    setFilters((f) => ({ ...f, page: v })), []);

  const toggleActive = useCallback(async (id: string, currentIsActive: boolean) => {
    // Optimistic update
    setBrands((prev) =>
      prev.map((b) => (b._id === id ? { ...b, isActive: !currentIsActive } : b))
    );
    try {
      await patchBrandActive(id, !currentIsActive);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      // Rollback
      setBrands((prev) =>
        prev.map((b) => (b._id === id ? { ...b, isActive: currentIsActive } : b))
      );
      throw err;
    }
  }, []);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return {
    brands,
    total,
    totalPages,
    isLoading,
    error,
    filters,
    setSearch,
    setPage,
    toggleActive,
    refresh,
  };
}