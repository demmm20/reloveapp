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

export interface UseCategoriesReturn {
  categories:     CategoryFlat[];
  allCategories:  CategoryFlat[];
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