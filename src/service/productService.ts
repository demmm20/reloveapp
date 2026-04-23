import { apiCall } from "@/lib/axios";
import type { AdminProduct, ProductFilters } from "@/types/product";

export const productService = {
  getProducts: async (filters: ProductFilters): Promise<{ data: AdminProduct[]; total: number }> => {
    const res = await apiCall.get("/admin/catalogue/products", { params: filters });
    return res.data.data;
  },

  updateVisibility: async (id: string, status: "active" | "archived"): Promise<void> => {
    await apiCall.patch(`/admin/catalogue/products/${id}/visibility`, { status });
  },
};