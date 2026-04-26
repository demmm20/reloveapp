"use client";
import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { categoryService } from "@/service/categoryService";

import {
  flattenTree,
  filterTreeBySearch,
  addSearchMatch,
  generateSlug,
  buildPathPreview,
} from "@/types/catalog";

// ============================================================
// TYPES
// ============================================================

export type {
  CategoryNode,
  CategoryFlat,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  UseCategoriesReturn,
} from "@/types/catalog";

import type {
  CategoryNode,
  CategoryFlat,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  UseCategoriesReturn,
} from "@/types/catalog";
import { getApiErrorMessage } from "@/utils/api-error";

export { generateSlug, buildPathPreview };

// ============================================================
// TREE HELPERS (untuk optimistic update)
// ============================================================

function updateNodeInTree(
  tree: CategoryNode[],
  id: string,
  payload: UpdateCategoryPayload,
): CategoryNode[] {
  return tree.map((node) => {
    if (node._id === id) {
      return {
        ...node,
        ...(payload.name !== undefined && { name: payload.name }),
        ...(payload.slug !== undefined && { slug: payload.slug }),
        updatedAt: new Date().toISOString(),
      };
    }
    if (node.children.length > 0) {
      return { ...node, children: updateNodeInTree(node.children, id, payload) };
    }
    return node;
  });
}

function removeNodeFromTree(tree: CategoryNode[], id: string): CategoryNode[] {
  return tree
    .filter((node) => node._id !== id)
    .map((node) =>
      node.children.length > 0
        ? { ...node, children: removeNodeFromTree(node.children, id) }
        : node,
    );
}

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
      const raw = await categoryService.getTree();
      return flattenTree(addSearchMatch(raw));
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

  const { data: treeData = [], isLoading, error } = useQuery({
    queryKey: categoryKeys.tree(),
    queryFn: async () => {
      const raw = await categoryService.getTree();
      return addSearchMatch(raw);
    },
    staleTime: 3 * 60 * 1000,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: categoryKeys.all });
  };

  const { mutateAsync: createCategory } = useMutation({
    mutationFn: categoryService.create,
    onSuccess: invalidate,
  });

  const { mutateAsync: _updateCategory } = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCategoryPayload }) =>
      categoryService.update(id, payload),

    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: categoryKeys.tree() });
      const previousTree = queryClient.getQueryData<CategoryNode[]>(categoryKeys.tree());

      if (previousTree) {
        queryClient.setQueryData<CategoryNode[]>(
          categoryKeys.tree(),
          updateNodeInTree(previousTree, id, payload),
        );
      }

      return { previousTree };
    },

    onError: (_err, _vars, context) => {
      if (context?.previousTree) {
        queryClient.setQueryData(categoryKeys.tree(), context.previousTree);
      }
    },

    onSettled: () => invalidate(),
  });

  const { mutateAsync: _deleteCategory } = useMutation({
    mutationFn: categoryService.delete,

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: categoryKeys.tree() });
      const previousTree = queryClient.getQueryData<CategoryNode[]>(categoryKeys.tree());

      if (previousTree) {
        queryClient.setQueryData<CategoryNode[]>(
          categoryKeys.tree(),
          removeNodeFromTree(previousTree, id),
        );
      }

      return { previousTree };
    },

    onError: (_err, _vars, context) => {
      if (context?.previousTree) {
        queryClient.setQueryData(categoryKeys.tree(), context.previousTree);
      }
    },

    onSettled: () => invalidate(),
  });

  const { mutateAsync: _moveCategory } = useMutation({
    mutationFn: ({ id, newParentId }: { id: string; newParentId: string | null }) =>
      categoryService.move(id, newParentId),
    // Optimistic update tidak feasible untuk move — butuh recompute ancestors,
    // path, depth, dan childCount parent lama + baru. Server invalidation saja.
    onSettled: () => invalidate(),
  });

  const allCategories = useMemo(() => flattenTree(treeData), [treeData]);

  const filteredTree = useMemo(() => {
    if (!search.trim()) return treeData;
    return filterTreeBySearch(treeData, search.trim().toLowerCase());
  }, [treeData, search]);

  const filteredFlat = useMemo(() => flattenTree(filteredTree), [filteredTree]);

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
    error: error ? getApiErrorMessage(error, "Gagal memuat kategori") : null,
    search,
    setSearch,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
  };
}