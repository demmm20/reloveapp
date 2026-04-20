// src/service/buyerService.ts

import { apiCall } from "@/lib/axios";
import { devConsole } from "@/utils/devConsole";
import {
  BuyerDetail,
  BuyerListResponse,
  BuyerSearchParams,
  SendPushNotificationParams,
} from "@/types/buyer";

const USE_MOCK = false;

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

export const getBuyerList = async (
  params: BuyerSearchParams,
): Promise<BuyerListResponse> => {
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

  try {
    const res = await apiCall.get<{ message: string; data: BuyerListResponse }>(
      "/admin/users/buyers",
      {
        params: {
          q: params.q || undefined,
          page: params.page,
          limit: params.limit,
        },
      },
    );
    return res.data.data;
  } catch (e) {
    console.error("[getBuyerList error]", e);
    throw e;
  }
};

export const getBuyerDetail = async (id: string): Promise<BuyerDetail> => {
  if (USE_MOCK) {
    const detail = MOCK_BUYER_DETAILS[id];
    if (!detail) throw new Error(`Mock: buyer ${id} not found`);
    return Promise.resolve(detail);
  }

  const res = await apiCall.get<{ message: string; data: BuyerDetail }>(
    `/admin/users/buyers/${id}`,
  );
  return res.data.data;
};

export const sendBuyerPushNotification = async (
  id: string,
  params: SendPushNotificationParams,
): Promise<{ ok: boolean; devicesNotified: number }> => {
  if (USE_MOCK) {
    devConsole.log("[MOCK] sendBuyerPushNotification", { id, params });
    return Promise.resolve({ ok: true, devicesNotified: 1 });
  }

  const res = await apiCall.post<{
    message: string;
    data: { ok: boolean; devicesNotified: number };
  }>(`/admin/users/buyers/${id}/push-notification`, params);
  return res.data.data;
};
