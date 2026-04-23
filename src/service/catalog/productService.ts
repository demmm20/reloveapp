import { apiCall } from "@/lib/axios";
import type {
  ProductFilters,
  ProductsResponse,
  UpdateVisibilityPayload,
  presetToRange,
} from "@/types/catalog";

// Helper di-copy dari types karena butuh runtime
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

// Placeholder image fallback (uncomment jika diperlukan)
// const PLACEHOLDER_IMAGE = "/images/placeholder.png";

export const productService = {
  /**
   * Get paginated list of products with filters
   */
  getAll: async (filters: ProductFilters): Promise<ProductsResponse> => {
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

    // Normalisasi: pastikan image selalu string
    return {
      data: result.data.map((p) => ({
        ...p,
        image: p.image, // || PLACEHOLDER_IMAGE,
      })),
      total: result.total,
    };
  },

  /**
   * Update product visibility status
   */
  updateVisibility: async (id: string, payload: UpdateVisibilityPayload): Promise<void> => {
    await apiCall.patch(`/admin/catalogue/products/${id}/visibility`, payload);
  },
};