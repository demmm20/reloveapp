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

const MOCK_SELLER_LIST: SellerListResponse = {
  kpis: {
    totalSellers: 3782,
    avgProductsPerSeller: 32,
    pendingVerificationCount: 200,
  },
  items: [
    {
      _id: "seller-001",
      username: "Demas",
      email: "Dems@gmail.com",
      phone: null,
      avatarUrl: null,
      cancelRate: null,
      sellerRegisteredAt: "2026-01-12T00:00:00.000Z",
      verificationStatus: "active",
      isSuspended: false,
      productCount: 12,
      totalOrdersCompleted: 12,
      lastActivity: new Date(
        Date.now() - 1 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      _id: "seller-002",
      username: "budisantoso",
      email: "budi@gmail.com",
      phone: null,
      avatarUrl: null,
      cancelRate: null,
      sellerRegisteredAt: "2026-01-15T00:00:00.000Z",
      verificationStatus: "under_review",
      isSuspended: false,
      productCount: 5,
      totalOrdersCompleted: 4,
      lastActivity: new Date(
        Date.now() - 3 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      _id: "seller-003",
      username: "sitirahma",
      phone: null,
      avatarUrl: null,
      cancelRate: null,
      email: "siti@gmail.com",
      sellerRegisteredAt: "2026-02-01T00:00:00.000Z",
      verificationStatus: "suspended",
      isSuspended: true,
      productCount: 0,
      totalOrdersCompleted: 2,
      lastActivity: new Date(
        Date.now() - 10 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      _id: "seller-004",
      username: "alexstore",
      email: "alex@gmail.com",
      phone: null,
      avatarUrl: null,
      cancelRate: null,
      sellerRegisteredAt: "2026-02-10T00:00:00.000Z",
      verificationStatus: "active",
      isSuspended: false,
      productCount: 20,
      totalOrdersCompleted: 30,
      lastActivity: new Date(
        Date.now() - 2 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      _id: "seller-005",
      username: "tokobaju",
      email: "tokobaju@gmail.com",
      phone: null,
      avatarUrl: null,
      cancelRate: null,
      sellerRegisteredAt: "2026-03-01T00:00:00.000Z",
      verificationStatus: "under_review",
      isSuspended: false,
      productCount: 8,
      totalOrdersCompleted: 0,
      lastActivity: null,
    },
  ],
  total: 5,
  page: 1,
  pages: 1,
};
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
      : MOCK_SELLER_LIST.items;
    return Promise.resolve({ ...MOCK_SELLER_LIST, items: filtered });
  }
  // 🚧 MOCK — SAMPAI SINI ↑

  try {
    const res = await apiCall.get<SellerListResponse>("/admin/sellers", {
      params: {
        q: params.q || undefined,
        sort: params.sort,
        page: params.page,
        limit: params.limit,
      },
    });
    return res.data;
  } catch (e) {
    if (process.env.NODE_ENV !== "production")
      console.log("[DEBUG] getSellerList error:", e);
    throw e;
  }
};
