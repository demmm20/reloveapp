import { apiCall } from "@/lib/axios";
import { devConsole } from "@/utils/devConsole";
import type {
  SellerDetail,
  SellerListResponse,
  SellerSearchParams,
} from "@/types/seller";

interface ApiEnvelope<T> {
  message: string;
  data: T;
}

export const getSellerList = async (
  params: SellerSearchParams,
): Promise<SellerListResponse> => {
  try {
    const res = await apiCall.get<ApiEnvelope<SellerListResponse>>(
      "/admin/sellers",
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
    devConsole.error("[getSellerList error]", e);
    throw e;
  }
};

export const getSellerDetail = async (id: string): Promise<SellerDetail> => {
  const res = await apiCall.get<ApiEnvelope<SellerDetail>>(
    `/admin/users/sellers/${id}`,
  );
  return res.data.data;
};
