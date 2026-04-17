"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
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
  createCategory: (payload: CreateCategoryPayload) => Promise<void>;
  updateCategory: (id: string, payload: UpdateCategoryPayload) => Promise<void>;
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
      isActive: node.isActive,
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

function addSearchMatch(nodes: any[]): CategoryNode[] {
  return nodes.map((node: any) => ({
    ...node,
    children: node.children?.length ? addSearchMatch(node.children) : [],
    isSearchMatch: true,
    createdAt: node.createdAt || "",
    updatedAt: node.updatedAt || "",
  }));
}

// ============================================================
// API FUNCTIONS
// ============================================================

async function fetchCategories(): Promise<CategoryNode[]> {
  const res = await apiCall.get("/categories/admin");
  return addSearchMatch(res.data.data);
}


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
// HOOK
// ============================================================

export function useCategories(): UseCategoriesReturn {
  const [treeData, setTreeData] = useState<CategoryNode[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch tree dari BE
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    
    fetchCategories()
      .then((data) => {
        if (!cancelled) setTreeData(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Gagal memuat kategori");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
      
    return () => { cancelled = true; };
  }, [refreshKey]);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // Flat list lengkap (untuk dropdown Add Form)
  const allCategories = useMemo(() => flattenTree(treeData), [treeData]);

  // Tree setelah filter search
  const filteredTree = useMemo(() => {
    if (!search.trim()) return treeData;
    return filterTreeBySearch(treeData, search.trim().toLowerCase());
  }, [treeData, search]);

  // Flat list dari tree yang sudah di-filter (untuk dropdown)
  const filteredFlat = useMemo(() => flattenTree(filteredTree), [filteredTree]);

  const createCategory = useCallback(async (payload: CreateCategoryPayload) => {
    await createCategoryApi(payload);
    refresh();
  }, [refresh]);

  const updateCategory = useCallback(async (id: string, payload: UpdateCategoryPayload) => {
    await updateCategoryApi(id, payload);
    refresh();
  }, [refresh]);

  const deleteCategory = useCallback(async (id: string) => {
    await deleteCategoryApi(id);
    refresh();
  }, [refresh]);

  const moveCategory = useCallback(async (id: string, newParentId: string | null) => {
    await moveCategoryApi(id, newParentId);
    refresh();
  }, [refresh]);

  return {
    categories: filteredFlat,
    allCategories,
    tree: filteredTree,
    isLoading,
    error,
    search,
    setSearch,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
  };
}