export type SellerVerificationStatus = "active" | "under_review" | "suspended";

export type SellerSort =
  | "newest"
  | "oldest"
  | "orders_desc"
  | "orders_asc"
  | "activity_desc"
  | "activity_asc";

// Mirrors GET /admin/sellers items[] row
// (see relove-be: SellerService.adminListSellers — items[])
export interface Seller {
  _id: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  avatarUrl: string | null;
  sellerRegisteredAt: string | null;
  verificationStatus: SellerVerificationStatus;
  isSuspended: boolean;
  productCount: number;
  totalOrdersReceived: number;
  totalOrdersCompleted: number;
  lastActivity: string | null;
}

// Mirrors GET /admin/users/sellers/:id
// (see relove-be: SellerService.adminGetSellerDetail)
export interface SellerDetail extends Seller {
  phone: string | null;
  cancelRate: number | null;
}

export interface SellerKpi {
  totalSellers: number;
  avgProductsPerSeller: number;
  pendingVerificationCount: number;
}

export interface SellerListResponse {
  kpis: SellerKpi;
  items: Seller[];
  total: number;
  page: number;
  pages: number;
}

export interface SellerSearchParams {
  q?: string;
  sort?: SellerSort;
  page: number;
  limit: number;
}
