// src/service/sellerService.ts

import { apiCall } from "@/lib/axios";
import type {
  Seller,
  SellerListResponse,
  SellerSearchParams,
} from "@/types/seller";

// ====================================================================
// 🚧 MOCK MODE — HAPUS BLOK INI SEMUA SAAT BE SUDAH SIAP (RA-22)
// ====================================================================
const USE_MOCK = true;

// Generate 25 mock sellers
// Generate 25 mock sellers (nama toko/brand)
const generateMockSellers = (): Seller[] => {
  const storeNames = [
    "FashionHub",
    "ElektroStore",
    "RumahKita",
    "GadgetZone",
    "BerkahJaya",
    "StyleMarket",
    "TechSolution",
    "MebelIndah",
    "Sportify",
    "BookCorner",
    "BeautyLounge",
    "OtomotifMaju",
    "BabyShop",
    "PetHouse",
    "KulinerNusantara",
    "Handicraft",
    "Stationeryku",
    "KesehatanPlus",
    "GameStation",
    "MusicLand",
    "PhotoStudio",
    "TravelGo",
    "FloristIndah",
    "JewelryClassic",
    "VintageStore",
  ];

  const statuses: Array<"active" | "under_review" | "suspended"> = [
    "active",
    "active",
    "active",
    "under_review",
    "suspended",
  ];

  return Array.from({ length: 25 }, (_, i) => {
    const id = (i + 1).toString().padStart(3, "0");
    const storeName = storeNames[i];
    const username = storeName.toLowerCase().replace(/\s/g, "");
    const status = statuses[i % statuses.length];

    return {
      _id: `seller-${id}`,
      username,
      email: `${username}@store.com`,
      phone: i % 3 === 0 ? null : `+62812${id}${id}${id}`,
      avatarUrl: null,
      cancelRate: i % 4 === 0 ? null : Math.floor(Math.random() * 10) + 1,
      sellerRegisteredAt: `2026-01-${((i % 28) + 1).toString().padStart(2, "0")}T00:00:00.000Z`,
      verificationStatus: status,
      isSuspended: status === "suspended",
      productCount: Math.floor(Math.random() * 100) + 1,
      totalOrdersCompleted: Math.floor(Math.random() * 500) + 1,
      lastActivity: new Date(
        Date.now() - (i % 30) * 24 * 60 * 60 * 1000,
      ).toISOString(),
    };
  });
};

const MOCK_SELLER_LIST: SellerListResponse = {
  kpis: {
    totalSellers: 3782,
    avgProductsPerSeller: 32,
    pendingVerificationCount: 200,
  },
  items: generateMockSellers(),
  total: 25,
  page: 1,
  pages: 3,
};

// Mock detail untuk side panel (sama dengan data di list)
const MOCK_SELLER_DETAILS: Record<string, Seller> = Object.fromEntries(
  generateMockSellers().map((seller) => [seller._id, seller]),
);
// ====================================================================
// 🚧 AKHIR MOCK — SAMPAI SINI YANG DIHAPUS
// ====================================================================

export const getSellerList = async (
  params: SellerSearchParams,
): Promise<SellerListResponse> => {
  // 🚧 MOCK — HAPUS BLOK INI SAAT BE SIAP ↓
  if (USE_MOCK) {
    const q = params.q?.toLowerCase() ?? "";
    const filtered = q
      ? MOCK_SELLER_LIST.items.filter(
          (s) =>
            s.username?.toLowerCase().includes(q) ||
            s.email?.toLowerCase().includes(q),
        )
      : [...MOCK_SELLER_LIST.items];

    // Pagination: potong data sesuai page & limit
    const start = (params.page - 1) * params.limit;
    const end = start + params.limit;
    const paginatedItems = filtered.slice(start, end);

    return Promise.resolve({
      ...MOCK_SELLER_LIST,
      items: paginatedItems,
      total: filtered.length,
      page: params.page,
      pages: Math.ceil(filtered.length / params.limit),
    });
  }
  // 🚧 MOCK — SAMPAI SINI ↑

  try {
    const res = await apiCall.get<{
      message: string;
      data: SellerListResponse;
    }>("/admin/sellers", {
      params: {
        q: params.q || undefined,
        sort: params.sort,
        page: params.page,
        limit: params.limit,
      },
    });
    return res.data.data;
  } catch (e) {
    if (process.env.NODE_ENV !== "production")
      console.log("[DEBUG] getSellerList error:", e);
    throw e;
  }
};

export const getSellerDetail = async (id: string): Promise<Seller> => {
  // 🚧 MOCK — HAPUS BLOK INI SAAT BE SIAP ↓
  if (USE_MOCK) {
    const detail = MOCK_SELLER_DETAILS[id];
    if (!detail) throw new Error(`Mock: seller ${id} not found`);
    return Promise.resolve(detail);
  }
  // 🚧 MOCK — SAMPAI SINI ↑

  const res = await apiCall.get<{ message: string; data: Seller }>(
    `/admin/sellers/${id}`,
  );
  return res.data.data;
};
