// ============================================================
// BRAND TYPES — Catalog Module
// ============================================================

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logoUrl: string;
  heroUrl: string;
  website: string;
  isActive: boolean;
  totalProducts: number;
  categories: Array<{
    _id: string;
    name: string;
    slug: string;
  }>;
  excludedCategoryIds?: string[];
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BrandsResponse {
  items: Brand[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BrandFilters {
  q?: string;        // FIX BUG-01: was "search", API uses ?q= param
  page: number;
  limit: number;
  categoryId?: string;
}

export interface CreateBrandPayload {
  name: string;
  slug: string;
  website?: string;
  categoryIds?: string[];
  // FIX BUG-02: logoFile removed — passed separately to service as transport concern
}

export interface UpdateBrandPayload {
  name?: string;
  slug?: string;
  website?: string;
  categoryIds?: string[];
}

// ── Add Brand Form ────────────────────────────────────────────────────────────
export interface AddBrandFormData {
  name: string;
  slug: string;
  website: string;
  categoryIds: string[];
  logoFile: File | null;
}

export interface CategoryOption {
  _id: string;
  name: string;
  path: string;
}