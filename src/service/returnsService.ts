import { apiCall } from "@/lib/axios";
import type {
  AdminReturnActionPayload,
  AdminSetApprovedItemsPayload,
  BookReturnShippingPayload,
  ReturnQueueQuery,
  ReturnQueueResponse,
  ReturnRequest,
  ShippingRateOption,
} from "@/features/returns/types";

const BASE = "/admin/returns";

/**
 * Admin-facing wrapper around the NestJS `AdminReturnsController` endpoints.
 * See relove-be/src/returns/returns.controller.ts (AdminReturnsController).
 */
export const returnsService = {
  getQueue: async (params: ReturnQueueQuery = {}) => {
    const res = await apiCall.get<ReturnQueueResponse>(BASE, { params });
    return res.data;
  },

  getById: async (id: string) => {
    const res = await apiCall.get<ReturnRequest>(`${BASE}/${id}`);
    return res.data;
  },

  forward: async (id: string, payload: AdminReturnActionPayload) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/forward`,
      payload,
    );
    return res.data;
  },

  reject: async (id: string, payload: AdminReturnActionPayload) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/reject`,
      payload,
    );
    return res.data;
  },

  requestBuyerRevision: async (
    id: string,
    payload: AdminReturnActionPayload,
  ) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/request-revision`,
      payload,
    );
    return res.data;
  },

  requestSellerRevision: async (
    id: string,
    payload: AdminReturnActionPayload,
  ) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/request-seller-revision`,
      payload,
    );
    return res.data;
  },

  finalApprove: async (id: string, payload: AdminReturnActionPayload) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/final-approve`,
      payload,
    );
    return res.data;
  },

  finalReject: async (id: string, payload: AdminReturnActionPayload) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/final-reject`,
      payload,
    );
    return res.data;
  },

  getShippingRates: async (id: string) => {
    const res = await apiCall.get<ShippingRateOption[]>(
      `${BASE}/${id}/shipping-rates`,
    );
    return res.data;
  },

  bookShipping: async (id: string, payload: BookReturnShippingPayload) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/book-return-shipping`,
      payload,
    );
    return res.data;
  },

  disputeBuyerFault: async (
    id: string,
    payload: AdminReturnActionPayload,
  ) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/dispute-buyer-fault`,
      payload,
    );
    return res.data;
  },

  disputeSellerFault: async (
    id: string,
    payload: AdminReturnActionPayload,
  ) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/dispute-seller-fault`,
      payload,
    );
    return res.data;
  },

  setApprovedItems: async (
    id: string,
    payload: AdminSetApprovedItemsPayload,
  ) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/admin-set-approved-items`,
      payload,
    );
    return res.data;
  },

  requestBuyerDisputeEvidence: async (
    id: string,
    payload: AdminReturnActionPayload,
  ) => {
    const res = await apiCall.post<ReturnRequest>(
      `${BASE}/${id}/admin-request-buyer-dispute-evidence`,
      payload,
    );
    return res.data;
  },
};
