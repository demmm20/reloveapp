export type Brand = {
  _id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  website?: string | null;
  isActive: boolean;
  supportedCategoryIds: string[];
};

export type BrandListItem = {
  _id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  website?: string | null;
};

export type AdminListResp = {
  items: (Brand | BrandListItem)[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type CategoryDoc = {
  _id: string;
  name: string;
  slug: string;
  path?: string;
  depth: number;
  childCount: number;
  isActive: boolean;
  ancestors?: Array<{ _id: string; name: string; slug: string }>;
};

export type CategorySearchResult = {
  _id: string;
  name: string;
  slug: string;
  depth: number;
  sort: number | null;
  childCount: number;
  hasChildren: boolean;
  breadcrumb: string;
  fullPath: string;
  ancestors: Array<{ _id: string; name: string; slug: string }>;
};
