"use client";
import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiCall } from "@/lib/axios";

// ============================================================
// TYPES
// ============================================================

/** Shape dari GET /categories/admin (nested tree dari BE) */
export interface CategoryNode {
  _id:          string;
  name:         string;
  slug:         string;
  parentId:     string | null;
  ancestors:    { _id: string; name: string; slug: string }[];
  path:         string;
  depth:        number;
  isActive:     boolean;
  childCount:   number;
  sort:         number | null;
  totalProducts: number;
  totalBrands:   number;
  children:     CategoryNode[];
  isSearchMatch: boolean; // true = hasil match langsung, false = ancestor konteks saja
  createdAt:    string;
  updatedAt:    string;
}

/** Flat version untuk dropdown & allCategories */
export interface CategoryFlat {
  _id:             string;
  name:            string;
  slug:            string;
  parentId:        string | null;
  ancestors:       { _id: string; name: string; slug: string }[];
  path:            string;
  depth:           number;
  isActive:        boolean;
  childCount:      number;
  sort:            number | null;
  totalProducts:   number;
  totalBrands:     number;
  createdAt:       string;
  updatedAt:       string;
}

export interface UseCategoriesReturn {
  /** Flat list yang sudah di-filter search (untuk dropdown, dll) */
  categories:     CategoryFlat[];
  /** Flat list LENGKAP tanpa filter — untuk dropdown Add Form supaya semua parent tersedia */
  allCategories:  CategoryFlat[];
  /** Tree hasil filter + ancestor context */
  tree:           CategoryNode[];
  isLoading:      boolean;
  error:          string | null;
  search:         string;
  setSearch:      (v: string) => void;
  refresh:        () => void;
  createCategory: (payload: CreateCategoryPayload) => Promise<CategoryNode>;
  updateCategory: (id: string, payload: UpdateCategoryPayload) => Promise<CategoryNode>;
  deleteCategory: (id: string) => Promise<void>;
  moveCategory:   (id: string, newParentId: string | null) => Promise<void>;
}

export interface CreateCategoryPayload {
  name:     string;
  slug:     string;
  parentId: string | null;
}

export interface UpdateCategoryPayload {
  name?:     string;
  slug?:     string;
  parentId?: string | null;
}

// ============================================================
// UTILITY
// ============================================================

/** Auto-generate slug kebab-case dari name (sama dengan BE slugify) */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Build path preview dari parentId dan flat list */
export function buildPathPreview(
  parentId: string | null,
  currentSlug: string,
  flat: CategoryFlat[],
): string {
  if (!parentId) return currentSlug || "";

  const parent = flat.find((c) => c._id === parentId);
  if (!parent) return currentSlug || "";

  return currentSlug ? `${parent.path}/${currentSlug}` : parent.path;
}

/** Flatten tree → array (untuk dropdown & search) */
function flattenTree(nodes: CategoryNode[]): CategoryFlat[] {
  const result: CategoryFlat[] = [];
  
  function traverse(node: CategoryNode) {
    result.push({
      _id: node._id,
      name: node.name,
      slug: node.slug,
      parentId: node.parentId,
      ancestors: node.ancestors,
      path: node.path,
      depth: node.depth,
      isActive: node.isActive ?? true,
      childCount: node.childCount,
      sort: node.sort,
      totalProducts: node.totalProducts,
      totalBrands: node.totalBrands,
      createdAt: node.createdAt || "",
      updatedAt: node.updatedAt || "",
    });
    node.children.forEach(traverse);
  }
  
  nodes.forEach(traverse);
  return result;
}

/** Filter tree by search query (recursive) */
function filterTreeBySearch(nodes: CategoryNode[], q: string): CategoryNode[] {
  const result: CategoryNode[] = [];
  
  for (const node of nodes) {
    const matches = node.name.toLowerCase().includes(q) || node.slug.toLowerCase().includes(q);
    const filteredChildren = node.children.length > 0 ? filterTreeBySearch(node.children, q) : [];
    
    if (matches || filteredChildren.length > 0) {
      result.push({
        ...node,
        children: filteredChildren,
        isSearchMatch: matches,
      });
    }
  }
  
  return result;
}

interface RawCategoryNode {
  _id: string;
  name: string;
  slug: string;
  parentId: string | null;
  ancestors: { _id: string; name: string; slug: string }[];
  path: string;
  depth: number;
  isActive?: boolean;
  childCount: number;
  sort: number | null;
  totalProducts: number;
  totalBrands: number;
  children?: RawCategoryNode[];
  createdAt?: string;
  updatedAt?: string;
}

function addSearchMatch(nodes: RawCategoryNode[]): CategoryNode[] {
  return nodes.map((node) => ({
    ...node,
    isActive: node.isActive ?? true,
    children: node.children?.length ? addSearchMatch(node.children) : [],
    isSearchMatch: true,
    createdAt: node.createdAt ?? "",
    updatedAt: node.updatedAt ?? "",
  }));
}

// ============================================================
// API FUNCTIONS
// ============================================================

async function createCategoryApi(payload: CreateCategoryPayload): Promise<CategoryNode> {
  const res = await apiCall.post("/categories/admin", payload);
  return res.data.data;
}

async function updateCategoryApi(id: string, payload: UpdateCategoryPayload): Promise<CategoryNode> {
  const res = await apiCall.patch(`/categories/admin/${id}`, payload);
  return res.data.data;
}

async function deleteCategoryApi(id: string): Promise<void> {
  await apiCall.delete(`/categories/admin/${id}`);
}

async function moveCategoryApi(id: string, newParentId: string | null): Promise<void> {
  await apiCall.post(`/categories/admin/${id}/move`, { newParentId });
}

// ============================================================
// QUERY KEYS
// ============================================================

export const categoryKeys = {
  all:  ["categories"] as const,
  tree: () => [...categoryKeys.all, "tree"] as const,
  flat: () => [...categoryKeys.all, "flat"] as const,
};

// ============================================================
// HOOKS
// ============================================================

/**
 * Flat list semua kategori — untuk dropdown di form brand/produk.
 * Cache 15 menit karena reference data, jarang berubah.
 * Bisa dipanggil dari komponen manapun, fetch hanya sekali berkat React Query cache.
 */
export function useFlatCategories() {
  return useQuery({
    queryKey: categoryKeys.flat(),
    queryFn:  async () => {
      const res = await apiCall.get("/categories/admin");
      const raw = res.data.data as CategoryNode[];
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

  // ── Fetch tree ──────────────────────────────────────────
  const { data: treeData = [], isLoading, error } = useQuery({
    queryKey: categoryKeys.tree(),
    queryFn:  async () => {
      const res = await apiCall.get("/categories/admin");
      return addSearchMatch(res.data.data as CategoryNode[]);
    },
    staleTime: 0, // tree halaman categories selalu fresh
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: categoryKeys.all });
  };

  // ── Mutations ───────────────────────────────────────────
  const { mutateAsync: createCategory } = useMutation({
    mutationFn: createCategoryApi,
    onSuccess:  invalidate,
  });

  const { mutateAsync: _updateCategory } = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCategoryPayload }) =>
      updateCategoryApi(id, payload),
    onSuccess: invalidate,
  });

  const { mutateAsync: _deleteCategory } = useMutation({
    mutationFn: deleteCategoryApi,
    onSuccess:  invalidate,
  });

  const { mutateAsync: _moveCategory } = useMutation({
    mutationFn: ({ id, newParentId }: { id: string; newParentId: string | null }) =>
      moveCategoryApi(id, newParentId),
    onSuccess: invalidate,
  });

  // ── Derived state ────────────────────────────────────────
  const allCategories = useMemo(() => flattenTree(treeData), [treeData]);

  const filteredTree = useMemo(() => {
    if (!search.trim()) return treeData;
    return filterTreeBySearch(treeData, search.trim().toLowerCase());
  }, [treeData, search]);

  const filteredFlat = useMemo(() => flattenTree(filteredTree), [filteredTree]);

  // ── Stable wrappers supaya signature tetap sama ──────────
  const updateCategory = (id: string, payload: UpdateCategoryPayload) =>
    _updateCategory({ id, payload });

  const deleteCategory = (id: string) => _deleteCategory(id);

  const moveCategory = (id: string, newParentId: string | null) =>
    _moveCategory({ id, newParentId });

  const refresh = () => invalidate();

  return {
    categories:     filteredFlat,
    allCategories,
    tree:           filteredTree,
    isLoading,
    error:          error ? (error instanceof Error ? error.message : "Gagal memuat kategori") : null,
    search,
    setSearch,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
  };
}