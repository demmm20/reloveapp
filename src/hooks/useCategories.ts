"use client";
import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { categoryService } from "@/service/catalog";
import type {
  CategoryNode,
  CategoryFlat,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  UseCategoriesReturn,
} from "@/types/catalog";
import {
  flattenTree,
  filterTreeBySearch,
} from "@/types/catalog";

// ============================================================
// QUERY KEYS
// ============================================================

export const categoryKeys = {
  all: ["categories"] as const,
  tree: () => [...categoryKeys.all, "tree"] as const,
  flat: () => [...categoryKeys.all, "flat"] as const,
};

// ============================================================
// HOOKS
// ============================================================

/**
 * Flat list semua kategori — untuk dropdown di form brand/produk.
 * Cache 15 menit karena reference data, jarang berubah.
 */
export function useFlatCategories() {
  return useQuery({
    queryKey: categoryKeys.flat(),
    queryFn: async () => {
      const tree = await categoryService.getTree();
      return flattenTree(tree);
    },
    staleTime: 15 * 60 * 1000,
  });
}

/**
 * Hook utama untuk halaman Categories — tree, search, CRUD.
 */
export function useCategories(): UseCategoriesReturn {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  // Fetch tree
  const { data: treeData = [], isLoading, error } = useQuery({
    queryKey: categoryKeys.tree(),
    queryFn: categoryService.getTree,
    staleTime: 0, // tree halaman categories selalu fresh
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: categoryKeys.all });
  };

  // Mutations
  const { mutateAsync: createCategory } = useMutation({
    mutationFn: (payload: CreateCategoryPayload) => categoryService.create(payload),
    onSuccess: invalidate,
  });

  const { mutateAsync: _updateCategory } = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCategoryPayload }) =>
      categoryService.update(id, payload),
    onSuccess: invalidate,
  });

  const { mutateAsync: _deleteCategory } = useMutation({
    mutationFn: (id: string) => categoryService.delete(id),
    onSuccess: invalidate,
  });

  const { mutateAsync: _moveCategory } = useMutation({
    mutationFn: ({ id, newParentId }: { id: string; newParentId: string | null }) =>
      categoryService.move(id, { newParentId }),
    onSuccess: invalidate,
  });

  // Derived state
  const allCategories = useMemo(() => flattenTree(treeData), [treeData]);

  const filteredTree = useMemo(() => {
    if (!search.trim()) return treeData;
    return filterTreeBySearch(treeData, search.trim().toLowerCase());
  }, [treeData, search]);

  const filteredFlat = useMemo(() => flattenTree(filteredTree), [filteredTree]);

  // Stable wrappers
  const updateCategory = (id: string, payload: UpdateCategoryPayload) =>
    _updateCategory({ id, payload });

  const deleteCategory = (id: string) => _deleteCategory(id);

  const moveCategory = (id: string, newParentId: string | null) =>
    _moveCategory({ id, newParentId });

  const refresh = () => invalidate();

  return {
    categories: filteredFlat,
    allCategories,
    tree: filteredTree,
    isLoading,
    error: error ? (error instanceof Error ? error.message : "Gagal memuat kategori") : null,
    search,
    setSearch,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
  };
}

// Re-export types dan utilities
export type { CategoryNode, CategoryFlat, CreateCategoryPayload, UpdateCategoryPayload };
export { generateSlug, buildPathPreview } from "@/types/catalog";