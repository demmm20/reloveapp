// ============================================================
// BRAND REQUEST TYPES — Catalog Module
// ============================================================

export type BrandRequestStatus = "pending" | "approved" | "rejected";

export interface BrandRequestRequester {
  _id: string;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

export interface BrandRequestCategoryRef {
  _id: string;
  name: string;
  slug: string;
  path?: string;
}

export interface BrandRequestProductRef {
  _id: string;
  name: string;
  media?: { thumbnail?: string };
  pricing?: { basePrice?: number };
  relations?: { sellerId?: string };
  availability?: { status?: string };
}

export interface BrandRequestReviewer {
  _id: string;
  username?: string;
  email?: string;
}

export interface BrandRequestCreatedBrand {
  _id: string;
  name: string;
  slug: string;
  logoUrl?: string;
}

export interface BrandRequest {
  _id: string;
  brandName: string;
  slug?: string;
  normalizedName?: string;
  notes?: string;

  requestedBy: BrandRequestRequester[];
  requestedCategoryIds: BrandRequestCategoryRef[];
  productIds: BrandRequestProductRef[];

  logoUrl?: string;
  heroUrl?: string;
  website?: string;

  status: BrandRequestStatus;
  reviewedBy?: BrandRequestReviewer | null;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  createdBrandId?: BrandRequestCreatedBrand | null;

  createdAt: string;
  updatedAt: string;
}

export interface BrandRequestFilters {
  status?: BrandRequestStatus;
  search?: string;
  sellerId?: string;
  page: number;
  limit: number;
}

/** Standard cross-repo pagination shape: `{ items, total, page, pageSize }`. */
export interface BrandRequestsResponse {
  items: BrandRequest[];
  total: number;
  page: number;
  pageSize: number;
}

export interface BrandRequestStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  recentRequests: Array<{
    _id: string;
    brandName: string;
    status: BrandRequestStatus;
    createdAt: string;
    requestedBy: Array<{ _id: string; username?: string }>;
  }>;
}

export interface ApproveBrandRequestPayload {
  slug?: string;
  logoUrl?: string;
  heroUrl?: string;
  website?: string;
  supportedCategoryIds?: string[];
}

export interface RejectBrandRequestPayload {
  reason: string;
}
