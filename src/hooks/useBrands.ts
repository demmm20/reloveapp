import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { brandService } from "@/service/brandService";
import type { Brand, BrandsResponse, UpdateBrandPayload } from "@/types/catalog";

// ============================================================
// QUERY KEYS
// ============================================================

export const brandKeys = {
  all: ["brands"] as const,
  list: (params: { page: number; limit: number; q?: string; categoryId?: string }) =>
    ["brands", "list", params] as const,
  detail: (id: string) => ["brands", "detail", id] as const, 
};

// ============================================================
// HOOKS
// ============================================================

export function useBrands(params: {
  page: number;
  limit: number;
  q?: string;
  categoryId?: string;
}) {
  return useQuery({
    queryKey: brandKeys.list(params),
    queryFn: () => brandService.getAll(params),
    staleTime: 30_000,
  });
}

export function useCreateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      payload,
      logoFile,
    }: {
      payload: { name: string; slug: string; website?: string; categoryIds?: string[] };
      logoFile?: File | null;
    }) => brandService.create(payload, logoFile),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: brandKeys.all }),
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
      logoFile,
    }: {
      id: string;
      payload: UpdateBrandPayload;
      logoFile?: File | null;
    }) => brandService.update(id, payload, logoFile),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: brandKeys.all }),
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: brandKeys.all }),
  });
}

export function useRestoreBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandService.restore(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: brandKeys.all }),
  });
}

export function useToggleActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      brandService.toggleActive(id, isActive),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: brandKeys.all }),
  });
}
