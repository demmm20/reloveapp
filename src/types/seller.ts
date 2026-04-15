// src/types/seller.ts

export type SellerVerificationStatus = "active" | "under_review" | "suspended";

export interface Seller {
  _id: string;
  username: string | null;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  cancelRate: number | null;
  sellerRegisteredAt: string | null;
  verificationStatus: SellerVerificationStatus;
  isSuspended: boolean;
  productCount: number;
  totalOrdersCompleted: number;
  lastActivity: string | null;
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
  sort?: "newest" | "oldest";
  page: number;
  limit: number;
}
