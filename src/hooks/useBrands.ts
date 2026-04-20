"use client";
import { useState, useEffect, useCallback } from "react";
import { apiCall } from "@/lib/axios";
import {
  Brand,
  BrandFilters,
  BrandsResponse,
  UseBrandsReturn,
  UpdateBrandPayload,
} from "@/types/Brand";

// ============================================================
// API FUNCTIONS
// ============================================================

async function fetchBrands(filters: BrandFilters): Promise<BrandsResponse> {
  const params: Record<string, string | number | undefined> = {
    page:  filters.page,
    limit: filters.limit,
  };
  if (filters.search) params.q = filters.search;
  if (filters.categoryId) params.categoryId = filters.categoryId;

  const res = await apiCall.get("/brands/admin", { params });
  return res.data.data as BrandsResponse;
}

async function toggleBrandActive(id: string, activate: boolean): Promise<void> {
  if (activate) {
    await apiCall.patch(`/brands/admin/${id}/restore`);
  } else {
    await apiCall.delete(`/brands/admin/${id}`);
  }
}

async function updateBrandApi(id: string, payload: UpdateBrandPayload, logoFile?: File | null): Promise<void> {
  const formData = new FormData();
  if (payload.name) formData.append("name", payload.name);
  if (payload.slug) formData.append("slug", payload.slug);
  if (payload.website !== undefined) formData.append("website", payload.website);
  if (payload.categoryIds) {
    formData.append("supportedCategoryIds", JSON.stringify(payload.categoryIds));
  }
  if (logoFile) formData.append("logo", logoFile);
    for (const [key, value] of formData.entries()) {
    console.log(`[FormData] ${key}:`, value);
  }

  await apiCall.patch(`/brands/admin/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

// ============================================================
// HOOK
// ============================================================

export function useBrands(initialFilters?: Partial<BrandFilters>): UseBrandsReturn {
  const [filters, setFilters] = useState<BrandFilters>({
    search: initialFilters?.search ?? "",
    page: initialFilters?.page ?? 1,
    limit: initialFilters?.limit ?? 10,
    categoryId: initialFilters?.categoryId,  // ✅ dari parameter
  });

  const [debouncedSearch, setDebounced] = useState(filters.search ?? "");
  const [brands, setBrands] = useState<Brand[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Debounce search 300ms
  useEffect(() => {
    const t = setTimeout(() => setDebounced(filters.search ?? ""), 300);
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
  }, [debouncedSearch, filters.page, filters.limit, filters.categoryId, refreshKey]); // ✅ tambah categoryId

  const setSearch = useCallback((v: string) =>
    setFilters((f) => ({ ...f, search: v, page: 1 })), []);

  const setPage = useCallback((v: number) =>
    setFilters((f) => ({ ...f, page: v })), []);

  const toggleActive = useCallback(async (id: string, currentIsActive: boolean) => {
    const activate = !currentIsActive;
    if (activate) {
      try {
        await toggleBrandActive(id, true);
        setRefreshKey((k) => k + 1);
      } catch (err) {
        throw err;
      }
    } else {
      // Snapshot via functional updater — tidak perlu brands/total di deps
      let snapshot: { brands: Brand[]; total: number } | null = null;

      setBrands((prev) => {
        snapshot = { brands: prev, total: 0 };
        return prev.filter((b) => b._id !== id);
      });
      setTotal((prev) => {
        if (snapshot) snapshot.total = prev;
        return prev - 1;
      });

      try {
        await toggleBrandActive(id, false);
        setRefreshKey((k) => k + 1);
      } catch (err) {
        if (snapshot) {
          setBrands((snapshot as { brands: Brand[]; total: number }).brands);
          setTotal((snapshot as { brands: Brand[]; total: number }).total);
        }
        throw err;
      }
    }
  }, []);

  const updateBrand = useCallback(async (id: string, payload: UpdateBrandPayload, logoFile?: File | null) => {
    await updateBrandApi(id, payload, logoFile);
    setRefreshKey((k) => k + 1);
  }, []);

  const refresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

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
    updateBrand,
    refresh,
  };
}