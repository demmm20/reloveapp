import { apiCall } from "@/lib/axios";
import type { Brand, BrandsResponse, UpdateBrandPayload } from "@/types/brand";

export const brandService = {
  getAll: async (params: {
    page: number;
    limit: number;
    q?: string;
    categoryId?: string;
  }): Promise<BrandsResponse> => {
    const res = await apiCall.get("/brands/admin", { params });
    return res.data.data;
  },

  create: async (payload: {
    name: string;
    slug: string;
    website?: string;
    categoryIds?: string[];
  }, logoFile?: File | null): Promise<Brand> => {
    const formData = new FormData();
    formData.append("name", payload.name);
    formData.append("slug", payload.slug);
    if (payload.website?.trim()) formData.append("website", payload.website.trim());
    if (payload.categoryIds?.length) {
      formData.append("supportedCategoryIds", JSON.stringify(payload.categoryIds));
    }
    if (logoFile) formData.append("logo", logoFile);

    const res = await apiCall.post("/brands/admin", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },

  update: async (id: string, payload: UpdateBrandPayload, logoFile?: File | null): Promise<Brand> => {
    const formData = new FormData();
    if (payload.name) formData.append("name", payload.name);
    if (payload.slug) formData.append("slug", payload.slug);
    if (payload.website !== undefined) formData.append("website", payload.website);
    if (payload.categoryIds) {
      formData.append("supportedCategoryIds", JSON.stringify(payload.categoryIds));
    }
    if (logoFile) formData.append("logo", logoFile);

    const res = await apiCall.patch(`/brands/admin/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },

  delete: async (id: string): Promise<{ deletedCount: number; productsArchived: number }> => {
    const res = await apiCall.delete(`/brands/admin/${id}`);
    return res.data.data;
  },

  restore: async (id: string): Promise<Brand> => {
    const res = await apiCall.patch(`/brands/admin/${id}/restore`);
    return res.data.data;
  },
};