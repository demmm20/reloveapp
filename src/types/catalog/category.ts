// ============================================================
// CATEGORY TYPES — Catalog Module
// ============================================================

/** Shape dari GET /categories/admin (nested tree dari BE) */
export interface CategoryNode {
  _id: string;
  name: string;
  slug: string;
  parentId: string | null;
  ancestors: { _id: string; name: string; slug: string }[];
  path: string;
  depth: number;
  isActive: boolean;
  childCount: number;
  sort: number | null;
  totalProducts: number;
  totalBrands: number;
  children: CategoryNode[];
  isSearchMatch: boolean; // true = hasil match langsung, false = ancestor konteks saja
  createdAt: string;
  updatedAt: string;
}

/** Flat version untuk dropdown & allCategories */
export interface CategoryFlat {
  _id: string;
  name: string;
  slug: string;
  parentId: string | null;
  ancestors: { _id: string; name: string; slug: string }[];
  path: string;
  depth: number;
  isActive: boolean;
  childCount: number;
  sort: number | null;
  totalProducts: number;
  totalBrands: number;
  createdAt: string;
  updatedAt: string;
}

export interface RawCategoryNode {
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

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  parentId: string | null;
}

export interface UpdateCategoryPayload {
  name?: string;
  slug?: string;
  parentId?: string | null;
}

export interface MoveCategoryPayload {
  newParentId: string | null;
}

export interface UseCategoriesReturn {
  /** Flat list yang sudah di-filter search (untuk dropdown, dll) */
  categories: CategoryFlat[];
  /** Flat list LENGKAP tanpa filter — untuk dropdown Add Form supaya semua parent tersedia */
  allCategories: CategoryFlat[];
  /** Tree hasil filter + ancestor context */
  tree: CategoryNode[];
  isLoading: boolean;
  error: string | null;
  search: string;
  setSearch: (v: string) => void;
  refresh: () => void;
  createCategory: (payload: CreateCategoryPayload) => Promise<CategoryNode>;
  updateCategory: (id: string, payload: UpdateCategoryPayload) => Promise<CategoryNode>;
  deleteCategory: (id: string) => Promise<void>;
  moveCategory: (id: string, newParentId: string | null) => Promise<void>;
}
