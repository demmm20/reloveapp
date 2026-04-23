import { apiCall } from "@/lib/axios";
import { devConsole } from "@/utils/devConsole";
import type {
  BuyerDetail,
  BuyerListResponse,
  BuyerSearchParams,
  SendPushNotificationParams,
  SendPushNotificationResult,
} from "@/types/buyer";

interface ApiEnvelope<T> {
  message: string;
  data: T;
}

export const getBuyerList = async (
  params: BuyerSearchParams,
): Promise<BuyerListResponse> => {
  try {
    const res = await apiCall.get<ApiEnvelope<BuyerListResponse>>(
      "/admin/users/buyers",
      {
        params: {
          q: params.q || undefined,
          sort: params.sort,
          page: params.page,
          limit: params.limit,
        },
      },
    );
    return res.data.data;
  } catch (e) {
    devConsole.error("[getBuyerList error]", e);
    throw e;
  }
};

export const getBuyerDetail = async (id: string): Promise<BuyerDetail> => {
  const res = await apiCall.get<ApiEnvelope<BuyerDetail>>(
    `/admin/users/buyers/${id}`,
  );
  return res.data.data;
};

export const sendBuyerPushNotification = async (
  id: string,
  params: SendPushNotificationParams,
): Promise<SendPushNotificationResult> => {
  const res = await apiCall.post<ApiEnvelope<SendPushNotificationResult>>(
    `/admin/users/buyers/${id}/push-notification`,
    params,
  );
  return res.data.data;
};
