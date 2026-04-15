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
  data: Array.from({ length: 25 }, (_, i) => {
    const id = (i + 1).toString().padStart(3, "0");
    const firstNames = [
      "Reza",
      "Alex",
      "Kate",
      "Budi",
      "Siti",
      "Andi",
      "Dewi",
      "Rizki",
      "Maya",
      "Joko",
      "Rina",
      "Agus",
      "Linda",
      "Tono",
      "Wati",
      "Hendra",
      "Nina",
      "Dodi",
      "Cindy",
      "Eka",
      "Bayu",
      "Sari",
      "Anton",
      "Yuli",
      "Rudi",
    ];
    const lastNames = [
      "Putra",
      "Ray",
      "Huntington",
      "Santoso",
      "Rahma",
      "Wijaya",
      "Kurniawan",
      "Pratiwi",
      "Setiawan",
      "Nugroho",
      "Sari",
      "Hidayat",
      "Lestari",
      "Gunawan",
      "Permata",
      "Kusuma",
      "Wulandari",
      "Hakim",
      "Ningsih",
      "Purnama",
      "Saputra",
      "Indah",
      "Mahendra",
      "Cahaya",
      "Utama",
    ];
    const firstName = firstNames[i];
    const lastName = lastNames[i];
    const username = `${firstName.toLowerCase()}${lastName.toLowerCase()}${id}`;

    return {
      _id: `mock-${id}`,
      username,
      firstName,
      lastName,
      avatarUrl: null,
      email: `${username}@example.com`,
      phone: i % 3 === 0 ? null : `+62812${id}${id}${id}`,
      gender: i % 2 === 0 ? ("male" as const) : ("female" as const),
      bio: i % 4 === 0 ? null : `Bio dari ${firstName} ${lastName}`,
      isProfileComplete: i % 5 !== 0,
      followerCount: Math.floor(Math.random() * 100),
      followingCount: Math.floor(Math.random() * 50),
      createdAt: `2026-01-${((i % 28) + 1).toString().padStart(2, "0")}T00:00:00.000Z`,
      totalOrders: Math.floor(Math.random() * 50) + 1,
      lastActivity: new Date(
        Date.now() - (i % 30) * 24 * 60 * 60 * 1000,
      ).toISOString(),
    };
  }),
  paging: { page: 1, limit: 10, total: 25, hasNext: true },
};

const MOCK_BUYER_DETAILS: Record<string, BuyerDetail> = Object.fromEntries(
  Array.from({ length: 25 }, (_, i) => {
    const id = (i + 1).toString().padStart(3, "0");
    const firstNames = [
      "Reza",
      "Alex",
      "Kate",
      "Budi",
      "Siti",
      "Andi",
      "Dewi",
      "Rizki",
      "Maya",
      "Joko",
      "Rina",
      "Agus",
      "Linda",
      "Tono",
      "Wati",
      "Hendra",
      "Nina",
      "Dodi",
      "Cindy",
      "Eka",
      "Bayu",
      "Sari",
      "Anton",
      "Yuli",
      "Rudi",
    ];
    const lastNames = [
      "Putra",
      "Ray",
      "Huntington",
      "Santoso",
      "Rahma",
      "Wijaya",
      "Kurniawan",
      "Pratiwi",
      "Setiawan",
      "Nugroho",
      "Sari",
      "Hidayat",
      "Lestari",
      "Gunawan",
      "Permata",
      "Kusuma",
      "Wulandari",
      "Hakim",
      "Ningsih",
      "Purnama",
      "Saputra",
      "Indah",
      "Mahendra",
      "Cahaya",
      "Utama",
    ];
    const firstName = firstNames[i];
    const lastName = lastNames[i];
    const username = `${firstName.toLowerCase()}${lastName.toLowerCase()}${id}`;

    return [
      `mock-${id}`,
      {
        _id: `mock-${id}`,
        username,
        firstName,
        lastName,
        avatarUrl: null,
        email: `${username}@example.com`,
        phone: i % 3 === 0 ? null : `+62812${id}${id}${id}`,
        createdAt: `2026-01-${((i % 28) + 1).toString().padStart(2, "0")}T00:00:00.000Z`,
        accountStatus: i % 5 === 0 ? "suspended" : "active",
        totalOrders: Math.floor(Math.random() * 100) + 1,
        totalSpent: Math.floor(Math.random() * 10000000) + 50000,
      },
    ];
  }),
);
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
      : [...MOCK_BUYER_LIST.data];

    // PAGINATION: potong data sesuai page & limit
    const start = (params.page - 1) * params.limit;
    const end = start + params.limit;
    const paginatedData = filtered.slice(start, end);

    return Promise.resolve({
      ...MOCK_BUYER_LIST,
      data: paginatedData,
      paging: {
        page: params.page,
        limit: params.limit,
        total: filtered.length,
        hasNext: end < filtered.length,
      },
    });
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
