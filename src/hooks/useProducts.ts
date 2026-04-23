import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productService } from "@/service/productService";
import type { ProductFilters, ProductStatus } from "@/types/catalog";

// Re-export types untuk backward compatibility
export type {
  AdminProduct,
  ProductStatus,
  DateRangePreset,
  ProductFilters,
  ProductUIFilters,
} from "@/types/catalog";

// DEBT-05: presetToRange, PRESET_LABELS, parseLastUpdated TIDAK di-re-export dari sini
// Consumers import langsung dari @/types/catalog

// ============================================================
// QUERY KEYS
// ============================================================

export const productKeys = {
  all: ["products"] as const,
  list: (filters: ProductFilters) => ["products", "list", filters] as const,
};

// ============================================================
// HOOKS
// ============================================================

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => productService.getProducts(filters),
    staleTime: 30_000,
  });
}

export function useUpdateVisibility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ProductStatus }) =>
      productService.updateVisibility(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}