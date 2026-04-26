import { apiCall } from "@/lib/axios";
import type {
  ProductFilters,
  ProductsResponse,
  ProductStatus,
} from "@/types/catalog";
import { presetToRange } from "@/utils/date-preset";

export const productService = {
  getProducts: async (filters: ProductFilters): Promise<ProductsResponse> => {
    const range = presetToRange(filters.datePreset);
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
      { params },
    );
    return res.data.data;
  },

  updateVisibility: async (id: string, status: ProductStatus): Promise<void> => {
    await apiCall.patch(`/admin/catalogue/products/${id}/visibility`, { status });
  },
};
