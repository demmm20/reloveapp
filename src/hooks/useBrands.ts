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

export function useBrands(
  params: {
    page: number;
    limit: number;
    q?: string;
    categoryId?: string;
  },
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: brandKeys.list(params),
    queryFn: () => brandService.getAll(params),
    staleTime: 30_000,
    enabled: options?.enabled ?? true,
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

    onMutate: async ({ id, isActive }) => {
      // Cancel outgoing refetches supaya tidak overwrite optimistic update
      await queryClient.cancelQueries({ queryKey: brandKeys.all });

      // Snapshot semua list queries yang ada di cache
      const previousQueries = queryClient.getQueriesData<BrandsResponse>({
        queryKey: brandKeys.all,
      });

      // Update semua list queries sekaligus
      queryClient.setQueriesData<BrandsResponse>(
        { queryKey: brandKeys.all },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: old.items.map((brand) =>
              brand._id === id ? { ...brand, isActive } : brand,
            ),
          };
        },
      );

      return { previousQueries };
    },

    onError: (_err, _vars, context) => {
      // Rollback semua queries ke snapshot sebelumnya
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.all });
    },
  });
}
