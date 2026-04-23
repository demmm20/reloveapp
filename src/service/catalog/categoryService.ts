import { apiCall } from "@/lib/axios";
import type {
  CategoryNode,
  RawCategoryNode,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  MoveCategoryPayload,
} from "@/types/catalog";

// Copy addSearchMatch dari types untuk runtime
function _addSearchMatch(nodes: RawCategoryNode[]): CategoryNode[] {
  return nodes.map((node) => ({
    ...node,
    isActive: node.isActive ?? true,
    children: node.children?.length ? _addSearchMatch(node.children) : [],
    isSearchMatch: true,
    createdAt: node.createdAt ?? "",
    updatedAt: node.updatedAt ?? "",
  }));
}

export const categoryService = {
  /**
   * Get category tree (admin)
   */
  getTree: async (): Promise<CategoryNode[]> => {
    const res = await apiCall.get<{ message: string; data: RawCategoryNode[] }>(
      "/categories/admin"
    );
    return _addSearchMatch(res.data.data);
  },

  /**
   * Create a new category
   */
  create: async (payload: CreateCategoryPayload): Promise<CategoryNode> => {
    const res = await apiCall.post<{ message: string; data: CategoryNode }>(
      "/categories/admin",
      payload
    );
    return res.data.data;
  },

  /**
   * Update an existing category
   */
  update: async (id: string, payload: UpdateCategoryPayload): Promise<CategoryNode> => {
    const res = await apiCall.patch<{ message: string; data: CategoryNode }>(
      `/categories/admin/${id}`,
      payload
    );
    return res.data.data;
  },

  /**
   * Soft delete a category
   */
  delete: async (id: string): Promise<void> => {
    await apiCall.delete(`/categories/admin/${id}`);
  },

  /**
   * Move a category to a new parent
   */
  move: async (id: string, payload: MoveCategoryPayload): Promise<void> => {
    await apiCall.post(`/categories/admin/${id}/move`, payload);
  },
};