import { apiCall } from "@/lib/axios";
import type {
  ApproveBrandRequestPayload,
  BrandRequest,
  BrandRequestFilters,
  BrandRequestStats,
  BrandRequestsResponse,
  RejectBrandRequestPayload,
} from "@/types/catalog";

export const brandRequestService = {
  list: async (filters: BrandRequestFilters): Promise<BrandRequestsResponse> => {
    const params: Record<string, string | number> = {
      page: filters.page,
      limit: filters.limit,
    };
    if (filters.status) params.status = filters.status;
    if (filters.search) params.search = filters.search;
    if (filters.sellerId) params.sellerId = filters.sellerId;

    const res = await apiCall.get<{ message: string; data: BrandRequestsResponse }>(
      "/brand-requests/admin/list",
      { params },
    );
    return res.data.data;
  },

  stats: async (): Promise<BrandRequestStats> => {
    const res = await apiCall.get<{ message: string; data: BrandRequestStats }>(
      "/brand-requests/admin/stats",
    );
    return res.data.data;
  },

  detail: async (id: string): Promise<BrandRequest> => {
    const res = await apiCall.get<{ message: string; data: BrandRequest }>(
      `/brand-requests/admin/${id}`,
    );
    return res.data.data;
  },

  approve: async (
    id: string,
    payload: ApproveBrandRequestPayload,
  ): Promise<{ brand: { _id: string; name: string }; productsUpdated: number }> => {
    const res = await apiCall.post<{
      message: string;
      data: {
        message: string;
        brand: { _id: string; name: string };
        productsUpdated: number;
        sellersNotified: number;
      };
    }>(`/brand-requests/admin/${id}/approve`, payload);
    return res.data.data;
  },

  reject: async (
    id: string,
    payload: RejectBrandRequestPayload,
  ): Promise<{ affectedProducts: number }> => {
    const res = await apiCall.post<{
      message: string;
      data: {
        message: string;
        affectedProducts: number;
        sellersToNotify: number;
      };
    }>(`/brand-requests/admin/${id}/reject`, payload);
    return res.data.data;
  },
};
