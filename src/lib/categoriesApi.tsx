// lib/categoriesApi.ts
import { httpGet, httpPost, httpPatch, httpDelete } from "./http";
import { toSlug } from "./utils";

/** ===== Types ===== */
export type CategoryAncestor = { _id: string; name: string; slug: string };

export type CategoryDoc = {
  _id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  depth: number;
  childCount: number;
  isActive?: boolean;
  sort?: number | null;
  path?: string; // BE field (fullPath)
  ancestors?: CategoryAncestor[];
  breadcrumb?: string; // FE convenience
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
};

export type AdminListResp<T = CategoryDoc> = {
  items: T[];
  page: number;
  totalPages: number;
  total: number;
  limit: number;
};

export type ListParams = Partial<{
  q: string;
  isActive: boolean;
  page: number;
  limit: number;
  parentId: string | null;
}>;

export type CreateCategoryDto = {
  name: string;
  parentId?: string | null;
  slug?: string;
  isActive?: boolean;
  sort?: number | null;
  attributeSetIds?: string[];
};

export type UpdateCategoryDto = Partial<{
  name: string;
  slug: string | null;
  parentId: string | null;
  isActive: boolean;
  sort: number | null;
  attributeSetIds: string[];
}>;

/** ===== Helpers ===== */
function buildBreadcrumb(c: CategoryDoc): string {
  if (c.breadcrumb) return c.breadcrumb;
  if (c.ancestors?.length) {
    return [...c.ancestors.map((a) => a.name), c.name].join(" → ");
  }
  // fallback: path like "women/tops/blouse"
  if (c.path) return c.path.split("/").join(" → ");
  return c.name;
}

function normalizeDoc(raw: any): CategoryDoc {
  const parentId =
    raw.parentId == null
      ? null
      : typeof raw.parentId === "string"
      ? raw.parentId
      : raw.parentId?.toString?.() ?? null;

  const ancestors: CategoryAncestor[] = Array.isArray(raw.ancestors)
    ? raw.ancestors.map((a: any) => ({
        _id: typeof a._id === "string" ? a._id : a._id?.toString?.(),
        name: a.name,
        slug: a.slug,
      }))
    : [];

  const doc: CategoryDoc = {
    _id: typeof raw._id === "string" ? raw._id : raw._id?.toString?.(),
    name: raw.name,
    slug: raw.slug,
    parentId,
    depth: raw.depth ?? ancestors?.length ?? 0,
    childCount: raw.childCount ?? 0,
    isActive: raw.isActive,
    sort: raw.sort ?? null,
    path: raw.path,
    ancestors,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    __v: raw.__v,
  };
  doc.breadcrumb = buildBreadcrumb(doc);
  return doc;
}

/** ===== Admin list/search (client-side paging over GET /categories/admin) ===== */
export async function listCategoriesAdmin(
  params: ListParams = {}
): Promise<AdminListResp<CategoryDoc>> {
  const allRaw = await httpGet<any[]>(`/categories/admin`);

  // helper: stringify ObjectId safely
  const idStr = (v: any) =>
    typeof v === "string" ? v : v?.toString?.() ?? null;

  // 1) Build a parentId -> count map
  const parentCount = new Map<string, number>();
  for (const r of allRaw ?? []) {
    const pid = idStr(r.parentId);
    if (pid) parentCount.set(pid, (parentCount.get(pid) ?? 0) + 1);
  }

  // 2) Normalize rows and override childCount using the computed map
  let rows = (allRaw ?? []).map((r: any) => {
    const doc = normalizeDoc(r);
    const computed = parentCount.get(doc._id) ?? 0;
    return { ...doc, childCount: computed };
  });

  // (optional) if you want to count only ACTIVE children in admin view, compute `parentCount`
  // using only rows where r.isActive === true.

  // 3) Apply your filters
  if (typeof params.isActive === "boolean") {
    rows = rows.filter((r) => Boolean(r.isActive) === params.isActive);
  }
  if (params.parentId !== undefined) {
    rows = rows.filter((r) => (r.parentId ?? null) === params.parentId);
  }
  if (params.q?.trim()) {
    const t = params.q.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        r.name.toLowerCase().includes(t) ||
        r.slug.toLowerCase().includes(t) ||
        (r.breadcrumb ?? "").toLowerCase().includes(t)
    );
  }

  // 4) Sort (depth → sort → name)
  rows.sort((a, b) => {
    if ((a.depth ?? 0) !== (b.depth ?? 0))
      return (a.depth ?? 0) - (b.depth ?? 0);
    if ((a.sort ?? 0) !== (b.sort ?? 0)) return (a.sort ?? 0) - (b.sort ?? 0);
    return a.name.localeCompare(b.name);
  });

  // 5) Paginate
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, params.limit ?? 20);
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = rows.slice(start, start + limit);

  return { items, page, totalPages, total, limit };
}

/** ===== Admin CRUD (match BE) ===== */
export async function getCategoryById(id: string): Promise<CategoryDoc> {
  const raw = await httpGet<any>(`/categories/admin/${id}`);
  return normalizeDoc(raw);
}

export async function createCategory(
  payload: CreateCategoryDto
): Promise<CategoryDoc> {
  const body: CreateCategoryDto = {
    ...payload,
    slug:
      payload.slug && payload.slug.trim().length > 0
        ? payload.slug
        : toSlug(payload.name),
  };
  const raw = await httpPost<any>("/categories/admin", body);
  return normalizeDoc(raw);
}

export async function updateCategory(
  id: string,
  payload: UpdateCategoryDto
): Promise<CategoryDoc> {
  const body = { ...payload };
  if (Object.prototype.hasOwnProperty.call(body, "slug") && body.slug === "") {
    (body as any).slug = null;
  }
  const raw = await httpPatch<any>(`/categories/admin/${id}`, body);
  return normalizeDoc(raw);
}

export async function deleteCategory(id: string): Promise<void> {
  await httpDelete(`/categories/admin/${id}`);
}

/** ===== Seller read (match BE) ===== */
export type BasicNode = {
  _id: string;
  name: string;
  slug: string;
  depth: number;
  sort: number | null;
  childCount: number;
  hasChildren: boolean;
};

let rootsCache: BasicNode[] | null = null;
const childrenCache = new Map<string, BasicNode[]>();
let allCache: CategoryDoc[] | null = null;

export async function getRoots(): Promise<BasicNode[]> {
  if (rootsCache) return rootsCache;
  rootsCache = await httpGet<BasicNode[]>("/categories/seller/roots");
  return rootsCache || [];
}

export async function getChildren(parentId: string): Promise<BasicNode[]> {
  if (childrenCache.has(parentId)) return childrenCache.get(parentId)!;
  const kids = await httpGet<BasicNode[]>(
    `/categories/seller/${parentId}/children`
  );
  childrenCache.set(parentId, kids || []);
  return kids || [];
}

export async function searchWithPath(name: string, parentId?: string) {
  const params = new URLSearchParams({ name });
  if (parentId) params.set("parentId", parentId);
  return httpGet(`/categories/seller/search-with-path?${params.toString()}`);
}

export async function getAllCategories(): Promise<CategoryDoc[]> {
  if (allCache) return allCache;
  const allRaw = await httpGet<any[]>(`/categories/admin`);
  allCache = (allRaw ?? []).map(normalizeDoc);
  return allCache;
}

/** ===== Category requests (seller → admin) ===== */

export type CategoryRequestStatus = "pending" | "approved" | "rejected";

export type CategoryRequestAdmin = {
  _id: string;
  name: string;
  slug?: string;
  parentId: string | null;
  parentName: string | null;
  parentBreadcrumb: string | null;
  status: "pending" | "approved" | "rejected";
  note?: string;
  adminNote?: string;
  requestedBy?: string;
  categoryId?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
};

/**
 * GET /categories/admin/requests?status=pending|approved|rejected
 * (BE route: GET api/categories/admin/requests)
 */
export async function listCategoryRequestsAdmin(
  status?: CategoryRequestStatus
): Promise<CategoryRequestAdmin[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return httpGet<CategoryRequestAdmin[]>(`/categories/admin/requests${qs}`);
}

/**
 * POST /categories/admin/requests/:id/review
 * body: { decision: "approved" | "rejected", adminNote?: string }
 * returns { request, category } where category is created Category on approve
 */
export async function reviewCategoryRequest(
  id: string,
  body: { decision: "approved" | "rejected"; adminNote?: string }
): Promise<{ request: CategoryRequestAdmin; category: CategoryDoc | null }> {
  return httpPost<{
    request: CategoryRequestAdmin;
    category: CategoryDoc | null;
  }>(`/categories/admin/requests/${id}/review`, body);
}
