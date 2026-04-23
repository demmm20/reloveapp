export type SellerVerificationStatus = "active" | "under_review" | "suspended";

export type SellerSort =
  | "newest"
  | "oldest"
  | "orders_desc"
  | "orders_asc"
  | "activity_desc"
  | "activity_asc";

/**
 * SellerListItem: Data returned by /admin/sellers list endpoint.
 * Contract: Does NOT include phone or cancelRate (see SellerDetail for those fields).
 * This is the summary-level view for table display.
 * Mirrors GET /admin/sellers items[] row (relove-be: SellerService.adminListSellers)
 */
export interface SellerListItem {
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

/**
 * SellerDetail: Data returned by /admin/sellers/:userId detail endpoint.
 * Contract: Extends SellerListItem with sensitive fields (phone, cancelRate).
 * Use this type when fetching single seller details, not for list displays.
 * Mirrors GET /admin/sellers/:id (relove-be: SellerService.adminGetSellerDetail)
 */
export interface SellerDetail extends SellerListItem {
  phone: string | null;
  cancelRate: number | null;
}

/** @deprecated Use SellerListItem instead. Kept for backward compatibility. */
export type Seller = SellerListItem;

export interface SellerKpi {
  totalSellers: number;
  avgProductsPerSeller: number;
  pendingVerificationCount: number;
}

export interface SellerListResponse {
  kpis: SellerKpi;
  items: SellerListItem[];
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
