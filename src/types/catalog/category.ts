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

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/** Auto-generate slug kebab-case dari name (sama dengan BE slugify) */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Build path preview dari parentId dan flat list */
export function buildPathPreview(
  parentId: string | null,
  currentSlug: string,
  flat: CategoryFlat[]
): string {
  if (!parentId) return currentSlug || "";
  const parent = flat.find((c) => c._id === parentId);
  if (!parent) return currentSlug || "";
  return currentSlug ? `${parent.path}/${currentSlug}` : parent.path;
}

/** Flatten tree → array (untuk dropdown & search) */
export function flattenTree(nodes: CategoryNode[]): CategoryFlat[] {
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
export function filterTreeBySearch(nodes: CategoryNode[], q: string): CategoryNode[] {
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

/** Add isSearchMatch field to raw category nodes */
export function addSearchMatch(nodes: RawCategoryNode[]): CategoryNode[] {
  return nodes.map((node) => ({
    ...node,
    isActive: node.isActive ?? true,
    children: node.children?.length ? addSearchMatch(node.children) : [],
    isSearchMatch: true,
    createdAt: node.createdAt ?? "",
    updatedAt: node.updatedAt ?? "",
  }));
}