// ============================================================
// BRAND TYPES — sesuai actual GET /brands/admin response
// ============================================================

export interface Brand {
  _id:                  string;
  name:                 string;
  slug:                 string;
  logoUrl:              string;
  heroUrl:              string;
  website:              string;
  isActive:             boolean;
  totalProducts:        number;  
  categories:           Array<{  
    _id:   string;  
    name:  string;
    slug:  string;
  }>;
  excludedCategoryIds?: string[];
  deletedAt?:           string | null;
  createdAt:            string;
  updatedAt:            string;
}

export interface BrandsResponse {
  items:      Brand[];
  page:       number;
  limit:      number;
  total:      number;
  totalPages: number;
}

export interface BrandFilters {
  search: string;
  page:   number;
  limit:  number;
  categoryId?: string; 
}

export interface UpdateBrandPayload {
  name?: string;
  slug?: string;
  website?: string;
  categoryIds?: string[];
}

export interface UseBrandsReturn {
  brands:       Brand[];
  total:        number;
  totalPages:   number;
  isLoading:    boolean;
  error:        string | null;
  filters:      BrandFilters;
  setSearch:    (v: string) => void;
  setPage:      (v: number) => void;
  toggleActive: (id: string, currentIsActive: boolean) => Promise<void>;
  updateBrand:  (id: string, payload: UpdateBrandPayload, logoFile?: File | null) => Promise<void>;
  refresh:      () => void;
}

// ── Add Brand Form ────────────────────────────────────────────────────────────

export interface AddBrandFormData {
  name:        string;
  slug:        string;
  website:     string;
  categoryIds: string[];
  logoFile:    File | null;
}

export interface CategoryOption {
  _id: string;
  name: string;
  path: string;
}