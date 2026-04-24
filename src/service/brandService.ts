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
    // FIX BUG-01: was filters.search — field is now q, matches API ?q= param
    if (filters.q) params.q = filters.q;
    if (filters.categoryId) params.categoryId = filters.categoryId;

    const res = await apiCall.get<{ message: string; data: BrandsResponse }>(
      "/brands/admin",
      { params }
    );
    return res.data.data;
  },

  /**
   * Create a new brand with optional logo upload
   * FIX BUG-02: logoFile extracted as separate arg — not part of domain payload
   */
  create: async (
    payload: CreateBrandPayload,
    logoFile?: File | null
  ): Promise<Brand> => {
    const formData = new FormData();
    formData.append("name", payload.name);
    formData.append("slug", payload.slug);
    if (payload.website) formData.append("website", payload.website);
    if (payload.categoryIds?.length) {
      formData.append("supportedCategoryIds", JSON.stringify(payload.categoryIds));
    }
    if (logoFile) {
      formData.append("logo", logoFile);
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
  update: async (
    id: string,
    payload: UpdateBrandPayload,
    logoFile?: File | null
  ): Promise<Brand> => {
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
   * Pakai PATCH isActive — tidak menyentuh deletedAt sama sekali
   */
  toggleActive: async (id: string, isActive: boolean): Promise<void> => {
    await apiCall.patch(`/brands/admin/${id}`, { isActive });
  },
};