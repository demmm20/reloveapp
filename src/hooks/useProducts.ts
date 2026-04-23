import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productService } from "@/service/productService";
import type { ProductFilters } from "@/types/product";

// Re-export types untuk backward compatibility
export type {
  AdminProduct,
  ProductStatus,
  DateRangePreset,
  ProductFilters,
} from "@/types/product";

export { presetToRange, PRESET_LABELS, parseLastUpdated } from "@/utils";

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
    mutationFn: ({ id, status }: { id: string; status: "active" | "archived" }) =>
      productService.updateVisibility(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}
