"use client";
import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { brandService } from "@/service/catalog";
import type {
  Brand,
  BrandFilters,
  BrandsResponse,
  UpdateBrandPayload,
  UseBrandsReturn,
} from "@/types/catalog";

// ============================================================
// QUERY KEYS
// ============================================================

export const brandKeys = {
  all: ["brands"] as const,
  list: (filters: BrandFilters) => [...brandKeys.all, "list", filters] as const,
};

// ============================================================
// DEFAULT FILTERS
// ============================================================

const DEFAULT_FILTERS: BrandFilters = {
  search: "",
  page: 1,
  limit: 10,
};

// ============================================================
// HOOK
// ============================================================

export function useBrands(initialFilters?: Partial<BrandFilters>): UseBrandsReturn {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<BrandFilters>({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });
  const [debouncedSearch, setDebounced] = useState(filters.search ?? "");

  // Debounce search 300ms
  useEffect(() => {
    const t = setTimeout(() => setDebounced(filters.search ?? ""), 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  // React Query fetch
  const currentFilters = { ...filters, search: debouncedSearch };
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: brandKeys.list(currentFilters),
    queryFn: () => brandService.getAll(currentFilters),
    staleTime: 0,
  });

  // Toggle active mutation
  const { mutateAsync: toggleActiveMutation } = useMutation({
    mutationFn: ({ id, activate }: { id: string; activate: boolean }) =>
      brandService.toggleActive(id, activate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.all });
    },
  });

  // Update brand mutation
  const { mutateAsync: updateBrandMutation } = useMutation({
    mutationFn: ({ id, payload, logoFile }: { id: string; payload: UpdateBrandPayload; logoFile?: File | null }) =>
      brandService.update(id, payload, logoFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.all });
    },
  });

  const setSearch = useCallback((v: string) => {
    setFilters((f) => ({ ...f, search: v, page: 1 }));
  }, []);

  const setPage = useCallback((v: number) => {
    setFilters((f) => ({ ...f, page: v }));
  }, []);

  const toggleActive = useCallback(async (id: string, currentIsActive: boolean) => {
    const activate = !currentIsActive;

    // Optimistic update untuk disable (hapus dari list)
    if (!activate) {
      // Simpan snapshot untuk rollback
      let snapshot: BrandsResponse | null = null;

      // Optimistic update
      queryClient.setQueryData<BrandsResponse | undefined>(
        brandKeys.list(currentFilters),
        (old) => {
          if (!old) return old;
          snapshot = { ...old };
          return {
            ...old,
            items: old.items.filter((b) => b._id !== id),
            total: old.total - 1,
          };
        }
      );

      try {
        await toggleActiveMutation({ id, activate: false });
      } catch (err) {
        // Rollback on error
        if (snapshot) {
          queryClient.setQueryData(brandKeys.list(currentFilters), snapshot);
        }
        throw err;
      }
    } else {
      // Enable: tidak perlu optimistic, langsung invalidate
      await toggleActiveMutation({ id, activate: true });
    }
  }, [toggleActiveMutation, queryClient, currentFilters]);

  const updateBrand = useCallback(async (id: string, payload: UpdateBrandPayload, logoFile?: File | null) => {
    await updateBrandMutation({ id, payload, logoFile });
  }, [updateBrandMutation]);

  const refresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    brands: data?.items ?? [],
    total: data?.total ?? 0,
    totalPages: data?.totalPages ?? 0,
    isLoading,
    error: error ? (error instanceof Error ? error.message : "Gagal memuat brands") : null,
    filters,
    setSearch,
    setPage,
    toggleActive,
    updateBrand,
    refresh,
  };
}

// Re-export types
export type { Brand, BrandFilters, UpdateBrandPayload };