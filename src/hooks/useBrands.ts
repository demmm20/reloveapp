"use client";
import { useState, useEffect, useCallback } from "react";
import { apiCall } from "@/lib/axios";
import {
  Brand,
  BrandFilters,
  BrandsResponse,
  UseBrandsReturn,
} from "@/types/Brand";

// TODO RA-40: set USE_MOCK = false setelah BE PATCH disable/enable ready
const USE_MOCK = true;

// ============================================================
// MOCK DATA — hapus setelah BE ready (RA-39 verified, RA-40 pending)
// ============================================================

const MOCK_BRANDS: Brand[] = [
  {
    _id: "68bf230e62687a8c0bad1f30",
    name: "Adidas",
    slug: "adidas",
    logoUrl: "https://preview.thenewsmarket.com/Previews/ADID/StillAssets/1920x1440/689347.jpg",
    heroUrl: "https://i.redd.it/k2r5uwvpsiob1.jpg",
    website: "https://www.adidas.com",
    isActive: true,
    supportedCategoryIds: [
      "68c2470a64d533cd1e295553",
      "68c2434b64d533cd1e2954c4",
      "68c2474864d533cd1e29555f",
      "68c2474b64d533cd1e295563",
      "68c2435064d533cd1e2954cc",
    ],
    createdAt: "2025-09-08T18:40:14.867Z",
    updatedAt: "2025-10-02T03:42:37.554Z",
  },
  {
    _id: "68bf231e62687a8c0bad1f36",
    name: "H&M",
    slug: "h-m",
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/5/53/H%26M-Logo.svg",
    heroUrl: "",
    website: "https://www.hm.com",
    isActive: true,
    supportedCategoryIds: [
      "68c1002335d2d30a787fc683",
      "68c23ce7ef3367561b94631f",
      "68c1002635d2d30a787fc687",
    ],
    createdAt: "2025-09-08T18:40:30.914Z",
    updatedAt: "2025-10-01T05:53:03.038Z",
  },
  {
    _id: "68bf220962687a8c0bad1f2b",
    name: "Nike",
    slug: "nike",
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg",
    heroUrl: "",
    website: "https://nike.com",
    isActive: true,
    supportedCategoryIds: [
      "68c2403f64d533cd1e295373",
      "68c2434d64d533cd1e2954c8",
    ],
    excludedCategoryIds: ["68c2417d64d533cd1e2953d1"],
    createdAt: "2025-09-08T18:35:53.473Z",
    updatedAt: "2026-02-05T02:02:14.268Z",
  },
  {
    _id: "68bf231662687a8c0bad1f33",
    name: "Zara",
    slug: "zara",
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/f/fd/Zara_Logo.svg",
    heroUrl: "",
    website: "https://www.zara.com",
    isActive: true,
    supportedCategoryIds: ["6916953b57d73e1a7833e7f5"],
    createdAt: "2025-09-08T18:40:22.602Z",
    updatedAt: "2025-11-14T02:34:46.408Z",
  },
  {
    _id: "68bf233062687a8c0bad1f39",
    name: "Uniqlo",
    slug: "uniqlo",
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/9/92/UNIQLO_logo.svg",
    heroUrl: "",
    website: "https://www.uniqlo.com",
    isActive: false,
    supportedCategoryIds: [
      "68c23ce7ef3367561b94631f",
      "68c23ceaef3367561b946323",
      "68c2403f64d533cd1e295373",
    ],
    createdAt: "2025-09-08T18:40:48.460Z",
    updatedAt: "2025-10-01T05:17:06.722Z",
  },
];

// ============================================================
// API FUNCTIONS
// ============================================================

async function fetchBrands(filters: BrandFilters): Promise<BrandsResponse> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 350));

    let result = [...MOCK_BRANDS];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter((b) =>
        b.name.toLowerCase().includes(q) ||
        b.slug.toLowerCase().includes(q)
      );
    }

    const total = result.length;
    const totalPages = Math.ceil(total / filters.limit);
    const start = (filters.page - 1) * filters.limit;

    return {
      items: result.slice(start, start + filters.limit),
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages,
    };
  }

  // ── REAL API (RA-39 verified) ────────────────────────────────────
  const params: Record<string, string | number> = {
    page:  filters.page,
    limit: filters.limit,
  };
  if (filters.search) params.search = filters.search;

  const res = await apiCall.get("/brands/admin", { params });
  return res.data as BrandsResponse;
}

/**
 * Disable brand → PATCH /brands/admin/:id  { isActive: false }
 * Enable brand  → PATCH /brands/admin/:id/restore
 * NOTE: RA-40 belum diverifikasi. USE_MOCK=true.
 * Saat RA-40 done, ubah USE_MOCK=false dan konfirmasi endpoint shape.
 */
async function patchBrandActive(id: string, activate: boolean): Promise<void> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300));
    const b = MOCK_BRANDS.find((b) => b._id === id);
    if (b) b.isActive = activate;
    return;
  }

  if (activate) {
    // Enable: restore endpoint (RA-40 spec)
    await apiCall.patch(`/brands/admin/${id}/restore`);
  } else {
    // Disable: archive (RA-40 spec)
    await apiCall.patch(`/brands/admin/${id}`, { status: "archived" });
  }
}

// ============================================================
// HOOK
// ============================================================

const DEFAULT_FILTERS: BrandFilters = {
  search: "",
  page:   1,
  limit:  10,
};

export function useBrands(): UseBrandsReturn {
  const [filters, setFilters]           = useState<BrandFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebounced] = useState("");
  const [brands, setBrands]             = useState<Brand[]>([]);
  const [total, setTotal]               = useState(0);
  const [totalPages, setTotalPages]     = useState(0);
  const [isLoading, setIsLoading]       = useState(false);
  const [error, setError]               = useState<string | null>(null);
  const [refreshKey, setRefreshKey]     = useState(0);

  // ── Debounce search 300ms ──────────────────────────────────────────────────
  // SAFE: efek ini HANYA track filters.search.
  // Tidak akan infinite loop karena setDebounced tidak mengubah filters.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(filters.search), 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  // SAFE: deps array spesifik, tidak include object/array baru tiap render.
  // cancelled flag mencegah setState setelah unmount (silent failure guard).
  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setError(null);

    fetchBrands({ ...filters, search: debouncedSearch })
      .then(({ items, total, totalPages }) => {
        if (!cancelled) {
          setBrands(items);
          setTotal(total);
          setTotalPages(totalPages);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Gagal memuat brands");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    debouncedSearch,
    filters.page,
    filters.limit,
    refreshKey,
    // NOTE: filters.search TIDAK di-include — sudah di-handle via debouncedSearch
    // Ini mencegah double-fetch saat user mengetik
  ]);

  // ── Stable callbacks via useCallback ──────────────────────────────────────
  // Setiap setter wrap dalam useCallback dengan deps [] agar referensi stabil.
  // Ini mencegah child component re-render tak perlu.

  const setSearch = useCallback((v: string) =>
    setFilters((f) => ({ ...f, search: v, page: 1 })), []);

  const setPage = useCallback((v: number) =>
    setFilters((f) => ({ ...f, page: v })), []);

  const toggleActive = useCallback(async (id: string, currentIsActive: boolean) => {
    // Optimistic: update lokal dulu
    setBrands((prev) =>
      prev.map((b) => (b._id === id ? { ...b, isActive: !currentIsActive } : b))
    );
    try {
      await patchBrandActive(id, !currentIsActive);
      // Refresh untuk sync dengan BE
      setRefreshKey((k) => k + 1);
    } catch (err) {
      // Rollback jika gagal
      setBrands((prev) =>
        prev.map((b) => (b._id === id ? { ...b, isActive: currentIsActive } : b))
      );
      throw err;
    }
  }, []);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return {
    brands,
    total,
    totalPages,
    isLoading,
    error,
    filters,
    setSearch,
    setPage,
    toggleActive,
    refresh,
  };
}