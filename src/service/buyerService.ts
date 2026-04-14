// src/service/buyerService.ts

import { apiCall } from "@/lib/axios";
import {
  BuyerDetail,
  BuyerListResponse,
  BuyerSearchParams,
  SendPushNotificationParams,
} from "@/components/user-management/types";
/**
 * Fetch paginated buyer list + KPI dalam 1 request.
 * Endpoint: GET /admin/users/buyers
 */
export const getBuyerList = async (
  params: BuyerSearchParams,
): Promise<BuyerListResponse> => {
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
/**
 * Fetch detail buyer by ID.
 * Endpoint: GET /admin/users/buyers/:id
 */
export const getBuyerDetail = async (id: string): Promise<BuyerDetail> => {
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
