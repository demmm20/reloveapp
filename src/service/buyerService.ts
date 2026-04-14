// src/service/buyerService.ts

import { apiCall } from "@/lib/axios";
import {
  BuyerDetail,
  BuyerListResponse,
  BuyerSearchParams,
  SendPushNotificationParams,
} from "@/types/buyer";
// ====================================================================
// 🚧 MOCK MODE — HAPUS BLOK INI SEMUA SAAT BE SUDAH SIAP
// ====================================================================
const USE_MOCK = true; // ← UBAH KE false SAAT BE SIAP

const MOCK_BUYER_LIST: BuyerListResponse = {
  kpis: {
    totalBuyers: 24700,
    transactingBuyers: 18200,
    repeatPurchaseRate: 0.42,
    refundRate: 0.032,
    trends: {
      totalBuyers: 20,
      transactingBuyers: 20,
      repeatPurchaseRate: 20,
      refundRate: -20,
    },
  },
  data: [
    {
      _id: "mock-001",
      username: "reza",
      firstName: "reza",
      lastName: "putra",
      avatarUrl: null,
      email: "reza@gmail.com",
      phone: "+6288217562143",
      gender: "male",
      bio: null,
      isProfileComplete: true,
      followerCount: 12,
      followingCount: 8,
      createdAt: "2026-01-12T00:00:00.000Z",
      totalOrders: 12,
      lastActivity: new Date(
        Date.now() - 1 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      _id: "mock-002",
      username: "alexieray",
      firstName: "Alex",
      lastName: "Ray",
      avatarUrl: null,
      email: "alexray@gmail.com",
      phone: "+6281234567890",
      gender: "male",
      bio: null,
      isProfileComplete: true,
      followerCount: 5,
      followingCount: 3,
      createdAt: "2026-01-12T00:00:00.000Z",
      totalOrders: 10,
      lastActivity: new Date(
        Date.now() - 2 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      _id: "mock-003",
      username: "hunkate",
      firstName: "Kate",
      lastName: "Hunington",
      avatarUrl: null,
      email: null,
      phone: null,
      gender: null,
      bio: null,
      isProfileComplete: false,
      followerCount: 0,
      followingCount: 1,
      createdAt: "2026-01-12T00:00:00.000Z",
      totalOrders: 8,
      lastActivity: new Date(
        Date.now() - 2 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      _id: "mock-004",
      username: "budisantoso",
      firstName: "Budi",
      lastName: "Santoso",
      avatarUrl: null,
      email: "budi@gmail.com",
      phone: "+6289876543210",
      gender: "male",
      bio: null,
      isProfileComplete: true,
      followerCount: 3,
      followingCount: 2,
      createdAt: "2026-01-12T00:00:00.000Z",
      totalOrders: 8,
      lastActivity: new Date(
        Date.now() - 4 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
    {
      _id: "mock-005",
      username: "sitirahma",
      firstName: "Siti",
      lastName: "Rahma",
      avatarUrl: null,
      email: "siti@gmail.com",
      phone: null,
      gender: "female",
      bio: null,
      isProfileComplete: false,
      followerCount: 1,
      followingCount: 0,
      createdAt: "2026-01-12T00:00:00.000Z",
      totalOrders: 7,
      lastActivity: new Date(
        Date.now() - 7 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
  ],
  paging: { page: 1, limit: 10, total: 5, hasNext: false },
};

const MOCK_BUYER_DETAILS: Record<string, BuyerDetail> = {
  "mock-001": {
    _id: "mock-001",
    username: "reza",
    firstName: "reza",
    lastName: "putra",
    avatarUrl: null,
    email: "reza@gmail.com",
    phone: "+6288217562143",
    createdAt: "2026-03-12T00:00:00.000Z",
    accountStatus: "active",
    totalOrders: 50,
    totalSpent: 500000000,
  },
  "mock-002": {
    _id: "mock-002",
    username: "alexieray",
    firstName: "Alex",
    lastName: "Ray",
    avatarUrl: null,
    email: "alexray@gmail.com",
    phone: "+6281234567890",
    createdAt: "2026-01-12T00:00:00.000Z",
    accountStatus: "active",
    totalOrders: 10,
    totalSpent: 1200000,
  },
  "mock-003": {
    _id: "mock-003",
    username: "hunkate",
    firstName: "Kate",
    lastName: "Hunington",
    avatarUrl: null,
    email: null,
    phone: null,
    createdAt: "2026-01-12T00:00:00.000Z",
    accountStatus: "suspended",
    totalOrders: 8,
    totalSpent: 980000,
  },
  "mock-004": {
    _id: "mock-004",
    username: "budisantoso",
    firstName: "Budi",
    lastName: "Santoso",
    avatarUrl: null,
    email: "budi@gmail.com",
    phone: "+6289876543210",
    createdAt: "2026-01-12T00:00:00.000Z",
    accountStatus: "active",
    totalOrders: 8,
    totalSpent: 450000,
  },
  "mock-005": {
    _id: "mock-005",
    username: "sitirahma",
    firstName: "Siti",
    lastName: "Rahma",
    avatarUrl: null,
    email: "siti@gmail.com",
    phone: null,
    createdAt: "2026-01-12T00:00:00.000Z",
    accountStatus: "active",
    totalOrders: 7,
    totalSpent: 320000,
  },
};
// ====================================================================
// 🚧 AKHIR MOCK — SAMPAI SINI YANG DIHAPUS
// ====================================================================

export const getBuyerList = async (
  params: BuyerSearchParams,
): Promise<BuyerListResponse> => {
  // 🚧 MOCK — HAPUS 8 BARIS INI SAAT BE SIAP ↓
  if (USE_MOCK) {
    const q = params.q?.toLowerCase() ?? "";
    const filtered = q
      ? MOCK_BUYER_LIST.data.filter(
          (b) =>
            b.username.toLowerCase().includes(q) ||
            [b.firstName, b.lastName]
              .filter(Boolean)
              .join(" ")
              .toLowerCase()
              .includes(q),
        )
      : MOCK_BUYER_LIST.data;
    return Promise.resolve({ ...MOCK_BUYER_LIST, data: filtered });
  }
  // 🚧 MOCK — SAMPAI SINI ↑

  try {
    const res = await apiCall.get<BuyerListResponse>("/admin/users/buyers", {
      params: {
        q: params.q || undefined,
        page: params.page,
        limit: params.limit,
      },
    });
    return res.data;
  } catch (e) {
    if (process.env.NODE_ENV !== "production")
      console.log("[DEBUG] getBuyerList error:", e);
    throw e;
  }
};

export const getBuyerDetail = async (id: string): Promise<BuyerDetail> => {
  // 🚧 MOCK — HAPUS 4 BARIS INI SAAT BE SIAP ↓
  if (USE_MOCK) {
    const detail = MOCK_BUYER_DETAILS[id];
    if (!detail) throw new Error(`Mock: buyer ${id} not found`);
    return Promise.resolve(detail);
  }
  // 🚧 MOCK — SAMPAI SINI ↑

  const res = await apiCall.get<BuyerDetail>(`/admin/users/buyers/${id}`);
  return res.data;
};

export const sendBuyerPushNotification = async (
  id: string,
  params: SendPushNotificationParams,
): Promise<{ ok: boolean; devicesNotified: number }> => {
  // 🚧 MOCK — HAPUS 4 BARIS INI SAAT BE SIAP ↓
  if (USE_MOCK) {
    if (process.env.NODE_ENV !== "production")
      console.log("[MOCK] sendBuyerPushNotification", { id, params });
    return Promise.resolve({ ok: true, devicesNotified: 1 });
  }
  // 🚧 MOCK — SAMPAI SINI ↑

  const res = await apiCall.post(
    `/admin/users/buyers/${id}/push-notification`,
    params,
  );
  return res.data;
};
