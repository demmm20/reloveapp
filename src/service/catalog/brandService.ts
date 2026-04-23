import { apiCall } from "@/lib/axios";
import type {
  Brand,
  BrandsResponse,
  BrandFilters,
  CreateBrandPayload,
  UpdateBrandPayload,
} from "@/types/catalog";

export const brandService = {
  /**
   * Get paginated list of brands with filters
   */
  getAll: async (filters: BrandFilters): Promise<BrandsResponse> => {
    const params: Record<string, string | number | undefined> = {
      page: filters.page,
      limit: filters.limit,
    };
    if (filters.search) params.q = filters.search;
    if (filters.categoryId) params.categoryId = filters.categoryId;

    const res = await apiCall.get<{ message: string; data: BrandsResponse }>(
      "/brands/admin",
      { params }
    );
    return res.data.data;
  },

  /**
   * Create a new brand with optional logo upload
   */
  create: async (payload: CreateBrandPayload): Promise<Brand> => {
    const formData = new FormData();
    formData.append("name", payload.name);
    formData.append("slug", payload.slug);
    if (payload.website) formData.append("website", payload.website);
    if (payload.categoryIds?.length) {
      formData.append("supportedCategoryIds", JSON.stringify(payload.categoryIds));
    }
    if (payload.logoFile) {
      formData.append("logo", payload.logoFile);
    }

    const res = await apiCall.post<{ message: string; data: Brand }>(
      "/brands/admin",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  },

  /**
   * Update an existing brand
   */
  update: async (id: string, payload: UpdateBrandPayload, logoFile?: File | null): Promise<Brand> => {
    const formData = new FormData();
    if (payload.name) formData.append("name", payload.name);
    if (payload.slug) formData.append("slug", payload.slug);
    if (payload.website !== undefined) formData.append("website", payload.website);
    if (payload.categoryIds) {
      formData.append("supportedCategoryIds", JSON.stringify(payload.categoryIds));
    }
    if (logoFile) {
      formData.append("logo", logoFile);
    }

    const res = await apiCall.patch<{ message: string; data: Brand }>(
      `/brands/admin/${id}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  },

  /**
   * Soft delete a brand (disable)
   */
  delete: async (id: string): Promise<void> => {
    await apiCall.delete(`/brands/admin/${id}`);
  },

  /**
   * Restore a soft-deleted brand (enable)
   */
  restore: async (id: string): Promise<void> => {
    await apiCall.patch(`/brands/admin/${id}/restore`);
  },

  /**
   * Toggle brand active status
   */
  toggleActive: async (id: string, activate: boolean): Promise<void> => {
    if (activate) {
      await brandService.restore(id);
    } else {
      await brandService.delete(id);
    }
  },
};