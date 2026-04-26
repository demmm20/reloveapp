import { apiCall } from "@/lib/axios";
import { getApiErrorMessage } from "@/utils/api-error";
import type {
  CategoryNode,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "@/types/catalog";

export const categoryService = {
  getTree: async (): Promise<CategoryNode[]> => {
    const res = await apiCall.get("/categories/admin");
    return res.data.data;
  },

  create: async (payload: CreateCategoryPayload): Promise<CategoryNode> => {
    const res = await apiCall.post("/categories/admin", payload);
    return res.data.data;
  },

  update: async (id: string, payload: UpdateCategoryPayload): Promise<CategoryNode> => {
    const res = await apiCall.patch(`/categories/admin/${id}`, payload);
    return res.data.data;
  },

  move: async (id: string, newParentId: string | null): Promise<void> => {
    await apiCall.post(`/categories/admin/${id}/move`, { newParentId });
  },

  delete: async (id: string): Promise<void> => {
    await apiCall.delete(`/categories/admin/${id}`);
  },

  restore: async (id: string): Promise<CategoryNode> => {
    const res = await apiCall.patch(`/categories/admin/${id}/restore`);
    return res.data.data;
  },
};