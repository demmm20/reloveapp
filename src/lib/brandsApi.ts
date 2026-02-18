// lib/brandsApi.ts
import { httpGet, httpPatch, httpPost, httpDelete } from "./http";
import type { Brand, CategoryDoc } from "../hooks/useBrand";

/* =================================
 * Brand CRUD
 * ================================= */

export async function getBrand(id: string): Promise<Brand> {
  return httpGet<Brand>(`/brands/admin/${id}`);
}

export async function updateBrand(
  id: string,
  body: Partial<Brand>
): Promise<Brand> {
  return httpPatch<Brand>(`/brands/admin/${id}`, body);
}

export async function deleteBrand(id: string): Promise<void> {
  await httpDelete(`/brands/admin/${id}`);
}

/* =================================
 * Category docs used for breadcrumbs/table
 * ================================= */

export async function getCategoryDoc(id: string): Promise<CategoryDoc> {
  return httpGet<CategoryDoc>(`/categories/admin/${id}`);
}

/* =================================
 * Brand <-> Category relations
 * ================================= */

export type AddBrandCategoriesResp = {
  brand: Brand;
  added: string[];
  skipped: string[];
  invalid: string[];
};

export async function addBrandCategories(
  brandId: string,
  categoryIds: string[]
): Promise<AddBrandCategoriesResp> {
  return httpPost<AddBrandCategoriesResp>(
    `/brands/admin/${brandId}/categories/add`,
    { categoryIds }
  );
}

export type RemoveBrandCategoriesResp = {
  brand: Brand;
  removed: string[];
  notFound: string[];
  invalid: string[];
};

export async function removeBrandCategories(
  brandId: string,
  categoryIds: string[]
): Promise<RemoveBrandCategoriesResp> {
  return httpPost<RemoveBrandCategoriesResp>(
    `/brands/admin/${brandId}/categories/remove`,
    { categoryIds }
  );
}

/* =================================
 * Brand requests (seller → admin)
 * ================================= */

export type BrandRequestStatus = "pending" | "approved" | "rejected";

export interface BrandRequestAdmin {
  _id: string;
  name: string;
  slug?: string;
  logoUrl?: string;
  website?: string;
  supportedCategoryIds: string[];
  status: BrandRequestStatus;
  note?: string;
  adminNote?: string;
  requestedBy?: string;
  brandId?: string | null;
  createdAt: string;
  reviewedAt?: string;
}

/**
 * GET /brands/admin/requests?status=pending|approved|rejected
 * (BE route: GET api/brands/admin/requests)
 */
export async function listBrandRequestsAdmin(
  status?: BrandRequestStatus
): Promise<BrandRequestAdmin[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return httpGet<BrandRequestAdmin[]>(`/brands/admin/requests${qs}`);
}

/**
 * POST /brands/admin/requests/:id/review
 * body: { decision: "approved" | "rejected", adminNote?: string }
 * returns { request, brand } where brand is the created Brand on approve
 */
export async function reviewBrandRequest(
  id: string,
  body: { decision: "approved" | "rejected"; adminNote?: string }
): Promise<{ request: BrandRequestAdmin; brand: Brand | null }> {
  return httpPost<{ request: BrandRequestAdmin; brand: Brand | null }>(
    `/brands/admin/requests/${id}/review`,
    body
  );
}
