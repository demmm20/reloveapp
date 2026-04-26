// ============================================================
// PRODUCT TYPES — Catalog Module
// ============================================================

export type ProductStatus = "active" | "archived";
export type DateRangePreset = "all" | "7d" | "30d" | "90d" | "custom";

export interface AdminProduct {
  _id: string;
  name: string;
  /** Nullable when the BE aggregation can't resolve a thumbnail. */
  image: string | null;
  /** Nullable when brand has been deleted or is not yet assigned. */
  brand: string | null;
  /** Nullable when seller profile is missing. */
  seller: string | null;
  /** Nullable when category has been deleted. */
  category: string | null;
  status: ProductStatus;
  price: number;
  stock: number;
  /** ISO 8601 string from BE */
  lastUpdated: string;
}

export interface ProductFilters {
  search: string;
  status: ProductStatus | "all";
  datePreset: DateRangePreset;
  dateFrom: string;
  dateTo: string;
  page: number;
  limit: number;
}

/** Identical to ProductFilters today; kept as a distinct alias so UI-only filter state can diverge later. */
export type ProductUIFilters = ProductFilters;

/** Standard cross-repo pagination shape: `{ items, total, page, pageSize }`. */
export interface ProductsResponse {
  items: AdminProduct[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UpdateVisibilityPayload {
  status: ProductStatus;
}

export interface UseProductsReturn {
  products: AdminProduct[];
  total: number;
  isLoading: boolean;
  error: string | null;
  filters: ProductFilters;
  setSearch: (v: string) => void;
  setStatus: (v: ProductStatus | "all") => void;
  setDatePreset: (preset: DateRangePreset, from?: string, to?: string) => void;
  setPage: (v: number) => void;
  updateVisibility: (id: string, status: ProductStatus) => Promise<void>;
  refresh: () => void;
}
