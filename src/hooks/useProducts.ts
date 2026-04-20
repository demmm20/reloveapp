"use client";
import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productService } from "@/service/catalog";
import type {
  AdminProduct,
  ProductStatus,
  DateRangePreset,
  ProductFilters,
  UseProductsReturn,
} from "@/types/catalog";

// ============================================================
// QUERY KEYS
// ============================================================

export const productKeys = {
  all: ["products"] as const,
  list: (filters: ProductFilters) => [...productKeys.all, "list", filters] as const,
};

// ============================================================
// DEFAULT FILTERS
// ============================================================

const DEFAULT_FILTERS: ProductFilters = {
  search: "",
  status: "all",
  datePreset: "7d",
  dateFrom: "",
  dateTo: "",
  page: 1,
  limit: 7,
};

// ============================================================
// HOOK
// ============================================================

export function useProducts(): UseProductsReturn {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<ProductFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebounced] = useState("");

  // Debounce search 300ms
  useEffect(() => {
    const t = setTimeout(() => setDebounced(filters.search), 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  // React Query fetch
  const currentFilters = { ...filters, search: debouncedSearch };
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: productKeys.list(currentFilters),
    queryFn: () => productService.getAll(currentFilters),
    staleTime: 0, // Selalu fresh untuk admin panel
  });

  // Visibility mutation
  const { mutateAsync: updateVisibilityMutation } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ProductStatus }) =>
      productService.updateVisibility(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });

  const setSearch = useCallback((v: string) => {
    setFilters((f) => ({ ...f, search: v, page: 1 }));
  }, []);

  const setStatus = useCallback((v: ProductStatus | "all") => {
    setFilters((f) => ({ ...f, status: v, page: 1 }));
  }, []);

  const setDatePreset = useCallback((preset: DateRangePreset, from = "", to = "") => {
    setFilters((f) => ({ ...f, datePreset: preset, dateFrom: from, dateTo: to, page: 1 }));
  }, []);

  const setPage = useCallback((v: number) => {
    setFilters((f) => ({ ...f, page: v }));
  }, []);

  const updateVisibility = useCallback(async (id: string, status: ProductStatus) => {
    await updateVisibilityMutation({ id, status });
  }, [updateVisibilityMutation]);

  const refresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    products: data?.data ?? [],
    total: data?.total ?? 0,
    isLoading,
    error: error ? (error instanceof Error ? error.message : "Gagal memuat produk") : null,
    filters,
    setSearch,
    setStatus,
    setDatePreset,
    setPage,
    updateVisibility,
    refresh,
  };
}

// Re-export types untuk backward compatibility
export type { AdminProduct, ProductStatus, DateRangePreset, ProductFilters };
export { PRESET_LABELS, presetToRange, parseLastUpdated } from "@/types/catalog";