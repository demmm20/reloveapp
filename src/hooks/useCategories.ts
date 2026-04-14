"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { apiCall } from "@/lib/axios";

// TODO RA-36 & RA-37: set USE_MOCK = false setelah BE ready
const USE_MOCK = true;

// ============================================================
// TYPES
// ============================================================

/** Shape persis dari GET /categories/admin (flat array dari BE) */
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
  attributeSetIds: string[];
  createdAt:       string;
  updatedAt:       string;
  deletedAt:       string | null;
  deletedBy:       string | null;
}

/** Node setelah flat → tree transform */
export interface CategoryNode extends CategoryFlat {
  children:      CategoryNode[];
  isSearchMatch: boolean; // true = hasil match langsung, false = ancestor konteks saja
}

export interface UseCategoriesReturn {
  /** Flat list yang sudah di-filter search (untuk dropdown, dll) */
  categories:     CategoryFlat[];
  /** Flat list LENGKAP tanpa filter — untuk dropdown Add Form supaya semua parent tersedia */
  allCategories:  CategoryFlat[];
  /** Tree hasil filter + ancestor context */
  tree:           CategoryNode[];
  isLoading:      boolean;
  error:          string | null;
  search:         string;
  setSearch:      (v: string) => void;
  refresh:        () => void;
  createCategory: (payload: CreateCategoryPayload) => Promise<void>;
  updateCategory: (id: string, payload: UpdateCategoryPayload) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  moveCategory:   (id: string, newParentId: string | null) => Promise<void>;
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

// ============================================================
// UTILITY — flat array → nested tree
// ============================================================

export function buildCategoryTree(
  flat: CategoryFlat[],
  matchIds?: Set<string>, // jika ada → tandai isSearchMatch per node
): CategoryNode[] {
  const map = new Map<string, CategoryNode>();
  const roots: CategoryNode[] = [];

  // Pass 1: buat semua node dengan children kosong
  flat.forEach((item) => {
    map.set(item._id, {
      ...item,
      children:      [],
      // Kalau matchIds tidak disupply (non-search mode) → semua dianggap match
      isSearchMatch: matchIds ? matchIds.has(item._id) : true,
    });
  });

  // Pass 2: tempel ke parent masing-masing
  flat.forEach((item) => {
    const node = map.get(item._id)!;
    if (item.parentId && map.has(item.parentId)) {
      map.get(item.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  // Sort: alphabetical per level (locale "id" untuk Bahasa Indonesia)
  function sortChildren(nodes: CategoryNode[]): CategoryNode[] {
    return nodes
      .sort((a, b) => a.name.localeCompare(b.name, "id"))
      .map((n) => ({ ...n, children: sortChildren(n.children) }));
  }

  return sortChildren(roots);
}

/** Auto-generate slug kebab-case dari name (sama dengan BE slugify) */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")  // hapus karakter non-word
    .replace(/[\s_]+/g, "-")   // spasi/underscore → dash
    .replace(/-+/g, "-")       // multiple dash → single
    .replace(/^-+|-+$/g, "");  // trim dash di ujung
}

/** Build path preview dari parentId dan flat list */
export function buildPathPreview(
  parentId: string | null,
  currentSlug: string,
  flat: CategoryFlat[],
): string {
  if (!parentId) return currentSlug || "";

  const parent = flat.find((c) => c._id === parentId);
  if (!parent) return currentSlug || "";

  // parent.path sudah lengkap dari BE
  return currentSlug ? `${parent.path}/${currentSlug}` : parent.path;
}

// ============================================================
// MOCK DATA — hapus setelah BE ready (RA-36)
// ============================================================

const MOCK_CATEGORIES: CategoryFlat[] = [
  // Root: Pakaian Wanita
  {
    _id: "68bf1092fa30203fee874b2d", name: "Pakaian Wanita", slug: "pakaian-wanita",
    parentId: null, ancestors: [], path: "pakaian-wanita", depth: 0,
    isActive: true, childCount: 4, sort: null, attributeSetIds: [],
    createdAt: "2025-09-10T04:00:00.000Z", updatedAt: "2025-09-10T04:00:00.000Z",
    deletedAt: null, deletedBy: null,
  },
  // Root: Pakaian Pria
  {
    _id: "68c1000935d2d30a787fc67f", name: "Pakaian Pria", slug: "pakaian-pria",
    parentId: null, ancestors: [], path: "pakaian-pria", depth: 0,
    isActive: true, childCount: 5, sort: null, attributeSetIds: [],
    createdAt: "2025-09-10T04:00:00.000Z", updatedAt: "2025-09-10T04:00:00.000Z",
    deletedAt: null, deletedBy: null,
  },
  // Root: Olahraga
  {
    _id: "68c2426764d533cd1e2954ac", name: "Olahraga", slug: "olahraga",
    parentId: null, ancestors: [], path: "olahraga", depth: 0,
    isActive: true, childCount: 4, sort: null, attributeSetIds: [],
    createdAt: "2025-09-11T03:00:00.000Z", updatedAt: "2025-09-11T03:00:00.000Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Wanita > Atasan
  {
    _id: "68c1002335d2d30a787fc683", name: "Atasan", slug: "atasan",
    parentId: "68bf1092fa30203fee874b2d",
    ancestors: [{ _id: "68bf1092fa30203fee874b2d", name: "Pakaian Wanita", slug: "pakaian-wanita" }],
    path: "pakaian-wanita/atasan", depth: 1,
    isActive: true, childCount: 9, sort: null, attributeSetIds: [],
    createdAt: "2025-09-10T04:35:47.291Z", updatedAt: "2025-11-14T02:34:35.115Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Wanita > Bawahan
  {
    _id: "68c1002635d2d30a787fc687", name: "Bawahan", slug: "bawahan",
    parentId: "68bf1092fa30203fee874b2d",
    ancestors: [{ _id: "68bf1092fa30203fee874b2d", name: "Pakaian Wanita", slug: "pakaian-wanita" }],
    path: "pakaian-wanita/bawahan", depth: 1,
    isActive: true, childCount: 4, sort: null, attributeSetIds: [],
    createdAt: "2025-09-10T04:35:50.112Z", updatedAt: "2025-09-10T07:24:06.394Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Wanita > Aksesoris
  {
    _id: "68c1002d35d2d30a787fc68f", name: "Aksesoris", slug: "aksesoris",
    parentId: "68bf1092fa30203fee874b2d",
    ancestors: [{ _id: "68bf1092fa30203fee874b2d", name: "Pakaian Wanita", slug: "pakaian-wanita" }],
    path: "pakaian-wanita/aksesoris", depth: 1,
    isActive: true, childCount: 0, sort: null, attributeSetIds: [],
    createdAt: "2025-09-10T04:35:57.819Z", updatedAt: "2025-09-10T04:35:57.819Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Wanita > Atasan > Atasan Lainnya
  {
    _id: "68c127322f706155ca074070", name: "Atasan Lainnya", slug: "atasan-lainnya",
    parentId: "68c1002335d2d30a787fc683",
    ancestors: [
      { _id: "68bf1092fa30203fee874b2d", name: "Pakaian Wanita", slug: "pakaian-wanita" },
      { _id: "68c1002335d2d30a787fc683", name: "Atasan", slug: "atasan" },
    ],
    path: "pakaian-wanita/atasan/atasan-lainnya", depth: 2,
    isActive: true, childCount: 0, sort: null, attributeSetIds: [],
    createdAt: "2025-09-10T07:22:26.016Z", updatedAt: "2025-09-10T07:22:26.016Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Wanita > Bawahan > Rok
  {
    _id: "68c127802f706155ca074087", name: "Rok", slug: "rok",
    parentId: "68c1002635d2d30a787fc687",
    ancestors: [
      { _id: "68bf1092fa30203fee874b2d", name: "Pakaian Wanita", slug: "pakaian-wanita" },
      { _id: "68c1002635d2d30a787fc687", name: "Bawahan", slug: "bawahan" },
    ],
    path: "pakaian-wanita/bawahan/rok", depth: 2,
    isActive: true, childCount: 3, sort: null, attributeSetIds: [],
    createdAt: "2025-09-10T07:24:00.000Z", updatedAt: "2025-09-10T07:24:00.000Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Wanita > Bawahan > Rok > A-Line Skirt
  {
    _id: "68c12d572f706155ca074118", name: "A-Line Skirt", slug: "a-line-skirt",
    parentId: "68c127802f706155ca074087",
    ancestors: [
      { _id: "68bf1092fa30203fee874b2d", name: "Pakaian Wanita", slug: "pakaian-wanita" },
      { _id: "68c1002635d2d30a787fc687", name: "Bawahan", slug: "bawahan" },
      { _id: "68c127802f706155ca074087", name: "Rok", slug: "rok" },
    ],
    path: "pakaian-wanita/bawahan/rok/a-line-skirt", depth: 3,
    isActive: true, childCount: 0, sort: null, attributeSetIds: [],
    createdAt: "2025-09-10T07:48:39.032Z", updatedAt: "2025-09-10T07:48:39.032Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Pria > Atasan
  {
    _id: "68c23ce7ef3367561b94631f", name: "Atasan", slug: "atasan",
    parentId: "68c1000935d2d30a787fc67f",
    ancestors: [{ _id: "68c1000935d2d30a787fc67f", name: "Pakaian Pria", slug: "pakaian-pria" }],
    path: "pakaian-pria/atasan", depth: 1,
    isActive: true, childCount: 5, sort: null, attributeSetIds: [],
    createdAt: "2025-09-11T03:07:19.288Z", updatedAt: "2025-09-11T03:22:33.530Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Pria > Bawahan
  {
    _id: "68c23ceaef3367561b946323", name: "Bawahan", slug: "bawahan",
    parentId: "68c1000935d2d30a787fc67f",
    ancestors: [{ _id: "68c1000935d2d30a787fc67f", name: "Pakaian Pria", slug: "pakaian-pria" }],
    path: "pakaian-pria/bawahan", depth: 1,
    isActive: true, childCount: 2, sort: null, attributeSetIds: [],
    createdAt: "2025-09-11T03:07:22.759Z", updatedAt: "2025-09-11T03:22:48.592Z",
    deletedAt: null, deletedBy: null,
  },
  // Pakaian Pria > Aksesoris & Jam
  {
    _id: "68c23cefef3367561b946327", name: "Aksesoris & Jam", slug: "aksesoris-jam",
    parentId: "68c1000935d2d30a787fc67f",
    ancestors: [{ _id: "68c1000935d2d30a787fc67f", name: "Pakaian Pria", slug: "pakaian-pria" }],
    path: "pakaian-pria/aksesoris-jam", depth: 1,
    isActive: true, childCount: 0, sort: null, attributeSetIds: [],
    createdAt: "2025-09-11T03:07:27.449Z", updatedAt: "2025-09-11T03:07:27.449Z",
    deletedAt: null, deletedBy: null,
  },
  // Olahraga > Lari
  {
    _id: "68c2434264d533cd1e2954bc", name: "Lari", slug: "lari",
    parentId: "68c2426764d533cd1e2954ac",
    ancestors: [{ _id: "68c2426764d533cd1e2954ac", name: "Olahraga", slug: "olahraga" }],
    path: "olahraga/lari", depth: 1,
    isActive: true, childCount: 3, sort: null, attributeSetIds: [],
    createdAt: "2025-09-11T03:34:26.000Z", updatedAt: "2025-09-11T03:34:26.000Z",
    deletedAt: null, deletedBy: null,
  },
  // Olahraga > Badminton
  {
    _id: "68c2434b64d533cd1e2954c4", name: "Badminton", slug: "badminton",
    parentId: "68c2426764d533cd1e2954ac",
    ancestors: [{ _id: "68c2426764d533cd1e2954ac", name: "Olahraga", slug: "olahraga" }],
    path: "olahraga/badminton", depth: 1,
    isActive: true, childCount: 0, sort: null, attributeSetIds: [],
    createdAt: "2025-09-11T03:34:35.110Z", updatedAt: "2025-09-11T03:37:54.524Z",
    deletedAt: null, deletedBy: null,
  },
  // Olahraga > Lari > Apparel
  {
    _id: "68c246e664d533cd1e295547", name: "Apparel", slug: "apparel",
    parentId: "68c2434264d533cd1e2954bc",
    ancestors: [
      { _id: "68c2426764d533cd1e2954ac", name: "Olahraga", slug: "olahraga" },
      { _id: "68c2434264d533cd1e2954bc", name: "Lari", slug: "lari" },
    ],
    path: "olahraga/lari/apparel", depth: 2,
    isActive: true, childCount: 7, sort: null, attributeSetIds: [],
    createdAt: "2025-09-11T03:49:58.449Z", updatedAt: "2025-09-11T03:51:59.171Z",
    deletedAt: null, deletedBy: null,
  },
  // Olahraga > Lari > Apparel > Baju Lari
  {
    _id: "68c2474864d533cd1e29555f", name: "Baju Lari", slug: "baju-lari",
    parentId: "68c246e664d533cd1e295547",
    ancestors: [
      { _id: "68c2426764d533cd1e2954ac", name: "Olahraga", slug: "olahraga" },
      { _id: "68c2434264d533cd1e2954bc", name: "Lari", slug: "lari" },
      { _id: "68c246e664d533cd1e295547", name: "Apparel", slug: "apparel" },
    ],
    path: "olahraga/lari/apparel/baju-lari", depth: 3,
    isActive: true, childCount: 0, sort: null, attributeSetIds: [],
    createdAt: "2025-09-11T03:51:36.179Z", updatedAt: "2025-09-11T03:51:36.179Z",
    deletedAt: null, deletedBy: null,
  },
];

// ============================================================
// API FUNCTIONS
// ============================================================

async function fetchCategories(): Promise<CategoryFlat[]> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 400));
    return MOCK_CATEGORIES;
  }
  const res = await apiCall.get("/categories/admin");
  return res.data;
}

async function createCategoryApi(payload: CreateCategoryPayload): Promise<CategoryFlat> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    const parent = payload.parentId
      ? MOCK_CATEGORIES.find((c) => c._id === payload.parentId) ?? null
      : null;
    const newCat: CategoryFlat = {
      _id:             Math.random().toString(36).slice(2),
      name:            payload.name,
      slug:            payload.slug,
      parentId:        payload.parentId,
      ancestors:       parent
        ? [...parent.ancestors, { _id: parent._id, name: parent.name, slug: parent.slug }]
        : [],
      path:            parent ? `${parent.path}/${payload.slug}` : payload.slug,
      depth:           parent ? parent.depth + 1 : 0,
      isActive:        true,
      childCount:      0,
      sort:            null,
      attributeSetIds: [],
      createdAt:       new Date().toISOString(),
      updatedAt:       new Date().toISOString(),
      deletedAt:       null,
      deletedBy:       null,
    };
    MOCK_CATEGORIES.push(newCat);
    if (parent) parent.childCount += 1;
    return newCat;
  }
  const res = await apiCall.post("/categories/admin", payload);
  return res.data;
}

async function updateCategoryApi(id: string, payload: UpdateCategoryPayload): Promise<CategoryFlat> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    const idx = MOCK_CATEGORIES.findIndex((c) => c._id === id);
    if (idx === -1) throw new Error("Category not found");
    MOCK_CATEGORIES[idx] = { ...MOCK_CATEGORIES[idx], ...payload, updatedAt: new Date().toISOString() };
    return MOCK_CATEGORIES[idx];
  }
  const res = await apiCall.patch(`/categories/admin/${id}`, payload);
  return res.data;
}

async function deleteCategoryApi(id: string): Promise<void> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    const cat = MOCK_CATEGORIES.find((c) => c._id === id);
    // Simulasi 409 jika ada children — real BE cek active products
    if (cat && cat.childCount > 0) {
      const err = Object.assign(new Error("Has active products"), {
        response: { status: 409, data: { message: "Category has active products or subcategories" } },
      });
      throw err;
    }
    const idx = MOCK_CATEGORIES.findIndex((c) => c._id === id);
    if (idx !== -1) MOCK_CATEGORIES.splice(idx, 1);
    return;
  }
  await apiCall.delete(`/categories/admin/${id}`);
}

async function moveCategoryApi(id: string, newParentId: string | null): Promise<void> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    const idx = MOCK_CATEGORIES.findIndex((c) => c._id === id);
    if (idx !== -1) MOCK_CATEGORIES[idx].parentId = newParentId;
    return;
  }
  await apiCall.post(`/categories/admin/${id}/move`, { newParentId });
}

// ============================================================
// HOOK
// ============================================================

export function useCategories(): UseCategoriesReturn {
  const [categories, setCategories] = useState<CategoryFlat[]>([]);
  const [isLoading, setIsLoading]   = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [search, setSearch]         = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchCategories()
      .then((data) => { if (!cancelled) setCategories(data); })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Gagal memuat kategori");
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [refreshKey]);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // ── Search dengan ancestor context ────────────────────────────────────────
  // FIX: dulu search tanpa ancestor menyebabkan matched node muncul sebagai root
  // (konteks hierarki hilang). Sekarang: ancestor dari setiap match ikut disertakan
  // ke dalam flat array yang di-build jadi tree, tapi ditandai isSearchMatch=false
  // supaya tree bisa render mereka dengan style berbeda (dim/muted).
  const { filteredFlat, matchIds } = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return { filteredFlat: categories, matchIds: null };

    const matched = categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q),
    );

    // Kumpulkan semua ancestor ID dari node yang match
    const ancestorIds = new Set<string>();
    matched.forEach((c) => c.ancestors.forEach((a) => ancestorIds.add(a._id)));

    const matchedIds = new Set(matched.map((c) => c._id));

    // Gabungkan: matched nodes + ancestor konteks (tanpa duplikat)
    const combined = categories.filter(
      (c) => matchedIds.has(c._id) || ancestorIds.has(c._id),
    );

    return { filteredFlat: combined, matchIds: matchedIds };
  }, [categories, search]);

  const tree = useMemo(
    () => buildCategoryTree(filteredFlat, matchIds ?? undefined),
    [filteredFlat, matchIds],
  );

  // categories yang di-expose ke komponen = filtered flat (untuk dropdown, dll)
  // allCategories = SELALU full list tanpa filter (untuk parent dropdown di Add Form)
  const createCategory = useCallback(async (payload: CreateCategoryPayload) => {
    await createCategoryApi(payload);
    refresh();
  }, [refresh]);

  const updateCategory = useCallback(async (id: string, payload: UpdateCategoryPayload) => {
    await updateCategoryApi(id, payload);
    refresh();
  }, [refresh]);

  const deleteCategory = useCallback(async (id: string) => {
    await deleteCategoryApi(id);
    refresh();
  }, [refresh]);

  const moveCategory = useCallback(async (id: string, newParentId: string | null) => {
    await moveCategoryApi(id, newParentId);
    refresh();
  }, [refresh]);

  return {
    categories:    filteredFlat,
    allCategories: categories,  // full list, tidak terpengaruh search
    tree,
    isLoading,
    error,
    search,
    setSearch,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
  };
}