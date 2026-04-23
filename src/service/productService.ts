import { apiCall } from "@/lib/axios";
import type {
  ProductFilters,
  ProductsResponse,
  ProductStatus,
} from "@/types/catalog";
// FIX BUG-07: presetToRange adalah function — tidak boleh di import type
// Service reimplementasi inline sebagai _presetToRange, import dihapus

const daysAgo = (n: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
};

const _presetToRange = (preset: string): { from: string; to: string } => {
  const today = new Date().toISOString().split("T")[0];
  switch (preset) {
    case "7d": return { from: daysAgo(7), to: today };
    case "30d": return { from: daysAgo(30), to: today };
    case "90d": return { from: daysAgo(90), to: today };
    default: return { from: "", to: "" };
  }
};

export const productService = {
  /**
   * Get paginated list of products with filters
   * FIX BUG-04: renamed from getAll → getProducts
   */
  getProducts: async (filters: ProductFilters): Promise<ProductsResponse> => {
    const range = _presetToRange(filters.datePreset);
    const from = filters.datePreset === "custom" ? filters.dateFrom : range.from;
    const to = filters.datePreset === "custom" ? filters.dateTo : range.to;

    const params: Record<string, string | number> = {
      page: filters.page,
      limit: filters.limit,
    };
    if (filters.search) params.search = filters.search;
    if (filters.status !== "all") params.status = filters.status;
    if (from) params.dateFrom = from;
    if (to) params.dateTo = to;

    const res = await apiCall.get<{ message: string; data: ProductsResponse }>(
      "/admin/catalogue/products",
      { params }
    );
    const result = res.data.data;

    return {
      data: result.data.map((p) => ({
        ...p,
        image: p.image,
      })),
      total: result.total,
    };
  },

  /**
   * Update product visibility status
   * FIX BUG-05: was (id, payload: UpdateVisibilityPayload) — now (id, status: ProductStatus)
   * Constructs { status } body internally, matches hook call pattern
   */
  updateVisibility: async (id: string, status: ProductStatus): Promise<void> => {
    await apiCall.patch(`/admin/catalogue/products/${id}/visibility`, { status });
  },
};