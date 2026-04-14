// src/service/buyerService.ts

import { apiCall } from "@/lib/axios";
import {
  BuyerDetail,
  BuyerListResponse,
  BuyerSearchParams,
  SendPushNotificationParams,
} from "@/components/user-management/types";
// ⚠️ MOCK — set NEXT_PUBLIC_USE_MOCK=false di .env.local setelah auth siap
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";
console.log(
  "[DEBUG] USE_MOCK:",
  USE_MOCK,
  "| ENV:",
  process.env.NEXT_PUBLIC_USE_MOCK,
);
const MOCK_BUYER_LIST: BuyerListResponse = {
  kpis: {
    totalBuyers: 120,
    transactingBuyers: 85,
    repeatPurchaseRate: 0.42,
    refundRate: 0.05,
    trends: {
      totalBuyers: 8.3,
      transactingBuyers: 5.1,
      repeatPurchaseRate: 2.4,
      refundRate: -1.2,
    },
  },
  data: [
    {
      _id: "mock-001",
      username: "ayuputri",
      firstName: "Ayu",
      lastName: "Putri",
      avatarUrl: null,
      email: "ayu@example.com",
      phone: "08123456789",
      gender: "female",
      bio: null,
      isProfileComplete: true,
      followerCount: 12,
      followingCount: 8,
      createdAt: "2024-01-15T08:00:00.000Z",
      totalOrders: 18,
      lastActivity: "2025-04-10T10:00:00.000Z",
    },
    {
      _id: "mock-002",
      username: "budi123",
      firstName: "Budi",
      lastName: "Santoso",
      avatarUrl: null,
      email: "budi@example.com",
      phone: "08234567890",
      gender: "male",
      bio: null,
      isProfileComplete: true,
      followerCount: 5,
      followingCount: 3,
      createdAt: "2024-03-20T08:00:00.000Z",
      totalOrders: 4,
      lastActivity: "2025-03-28T10:00:00.000Z",
    },
  ],
  paging: { page: 1, limit: 10, total: 2, hasNext: false },
};

const MOCK_BUYER_DETAIL: BuyerDetail = {
  _id: "mock-001",
  username: "ayuputri",
  firstName: "Ayu",
  lastName: "Putri",
  avatarUrl: null,
  email: "ayu@example.com",
  phone: "08123456789",
  createdAt: "2024-01-15T08:00:00.000Z",
  accountStatus: "active",
  totalOrders: 18,
  totalSpent: 1250000,
};
/**
 * Fetch paginated buyer list + KPI dalam 1 request.
 * Endpoint: GET /admin/users/buyers
 */
export const getBuyerList = async (
  params: BuyerSearchParams,
): Promise<BuyerListResponse> => {
  if (USE_MOCK) return MOCK_BUYER_LIST;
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
    console.error("[DEBUG] getBuyerList error:", e); // NEW
    throw e;
  }
};
/**
 * Fetch detail buyer by ID.
 * Endpoint: GET /admin/users/buyers/:id
 */
export const getBuyerDetail = async (id: string): Promise<BuyerDetail> => {
  if (USE_MOCK) return MOCK_BUYER_DETAIL;
  const res = await apiCall.get<BuyerDetail>(`/admin/users/buyers/${id}`);
  return res.data;
};

/**
 * Kirim push notification ke buyer.
 * Endpoint: POST /admin/users/buyers/:id/push-notification
 */
export const sendBuyerPushNotification = async (
  id: string,
  params: SendPushNotificationParams,
): Promise<{ ok: boolean; devicesNotified: number }> => {
  const res = await apiCall.post(
    `/admin/users/buyers/${id}/push-notification`,
    params,
  );
  return res.data;
};
