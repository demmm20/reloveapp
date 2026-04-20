// src/service/orderService.ts
// Service layer untuk Epic RA-41 Order Management
// Pola mengikuti bannerService.ts

import { apiCall } from "@/lib/axios";
import type {
  AdminOrderActionResponse,
  AdminOrderDetail,
  ApproveOrderPayload,
  DeclineOrderPayload,
  OrderIssueListItem,
  OrderIssuesFilters,
  OrderIssuesResponse,
  OrderListFilters,
  OrderListResponse,
  
  OrderOverviewResponse,
} from "@/types/order/order";
import {
  MOCK_ORDER_DETAIL,
  MOCK_ORDER_ISSUES,
  MOCK_ORDER_ISSUES_ITEMS,
  MOCK_ORDER_LIST,
  MOCK_OVERVIEW,
} from "./mocks/orderMocks";

// ============================================
// MOCK TOGGLE
// Set ke false saat BE ready (RA-95)
// ============================================
const USE_MOCK = true;

// ============================================
// Helper untuk delay mock (simulasi network)
// ============================================
const mockDelay = (ms: number = 300) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ============================================
// Service Methods
// ============================================

export const orderService = {
  /**
   * RA-46: Get order overview statistics
   */
  getOverview: async (year?: number): Promise<OrderOverviewResponse> => {
    if (USE_MOCK) {
      await mockDelay(500);
      return MOCK_OVERVIEW;
    }

    const res = await apiCall.get<OrderOverviewResponse>(
      "/admin/orders/overview",
      { params: { year } }
    );
    return res.data;
  },

  /**
   * RA-47: Get paginated list of orders
   */
  getList: async (filters: OrderListFilters = {}): Promise<OrderListResponse> => {
    if (USE_MOCK) {
      await mockDelay(400);

      // Simulasi filter sederhana untuk mock
      let filteredData = [...MOCK_ORDER_LIST.data];
        if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filteredData = filteredData.filter(
            (order) =>
            order.orderNumber.toLowerCase().includes(searchLower) ||
            order.buyer.name.toLowerCase().includes(searchLower) ||
            order.seller.name.toLowerCase().includes(searchLower) ||
            order.items.some((item) => item.name.toLowerCase().includes(searchLower))
        );
        }

        if (filters.orderStatus) {
        filteredData = filteredData.filter(
            (order) => order.status === filters.orderStatus
        );
        }

        if (filters.paymentStatus) {
        const getPaymentStatus = (status: string) => {
            if (["fully_refunded", "partially_refunded"].includes(status))
            return "refund";
            if (["pending"].includes(status)) return "pending";
            return "paid";
        };

        filteredData = filteredData.filter((order) => {
            const ps = getPaymentStatus(order.status);
            if (filters.paymentStatus === "expired") return ps === "pending";
            return ps === filters.paymentStatus;
        });
        }

        if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        filteredData = filteredData.filter(
            (order) => new Date(order.createdAt) >= fromDate
        );
        }

        if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        filteredData = filteredData.filter(
            (order) => new Date(order.createdAt) <= toDate
        );
        }

      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const start = (page - 1) * limit;
      const paginatedData = filteredData.slice(start, start + limit);

      return {
        data: paginatedData,
        pagination: {
          page,
          limit,
          total: filteredData.length,
          hasNext: start + limit < filteredData.length,
        },
      };
    }

    const res = await apiCall.get<OrderListResponse>("/admin/orders", {
      params: filters,
    });
    return res.data;
  },

  /**
   * RA-47: Get single order detail by ID or orderNumber
   */
  getDetail: async (id: string): Promise<AdminOrderDetail> => {
    if (USE_MOCK) {
      await mockDelay(300);
      // Bisa dikembangkan untuk return detail berbeda berdasarkan ID
      return MOCK_ORDER_DETAIL;
    }

    const res = await apiCall.get<AdminOrderDetail>(`/admin/orders/${id}`);
    return res.data;
  },

  /**
   * RA-48: Download invoice as PDF
   */
  downloadInvoice: async (id: string): Promise<Blob> => {
    if (USE_MOCK) {
      await mockDelay(500);
      // Return mock PDF blob
      return new Blob(
        [
          `MOCK INVOICE PDF\nOrder ID: ${id}\nGenerated: ${new Date().toISOString()}`,
        ],
        { type: "application/pdf" }
      );
    }

    const res = await apiCall.get(`/admin/orders/${id}/invoice`, {
      responseType: "blob",
    });
    return res.data;
  },

  /**
   * RA-49: Approve order (refund/dispute)
   */
  approve: async (
    id: string,
    payload: ApproveOrderPayload = {}
  ): Promise<AdminOrderActionResponse> => {
    if (USE_MOCK) {
      await mockDelay(400);
      return {
        _id: id,
        orderNumber: MOCK_ORDER_DETAIL.orderNumber,
        status: "refund_approved",
        statusHistory: [
          ...MOCK_ORDER_DETAIL.statusHistory,
          {
            status: "refund_approved",
            changedAt: new Date(),
            changedBy: "admin",
            notes: payload.notes,
          },
        ],
        message: "Order approved successfully",
      };
    }

    const res = await apiCall.post<AdminOrderActionResponse>(
      `/admin/orders/${id}/approve`,
      payload
    );
    return res.data;
  },

  /**
   * RA-49: Decline order (refund/dispute)
   */
  decline: async (
    id: string,
    payload: DeclineOrderPayload
  ): Promise<AdminOrderActionResponse> => {
    if (USE_MOCK) {
      await mockDelay(400);
      return {
        _id: id,
        orderNumber: MOCK_ORDER_DETAIL.orderNumber,
        status: "refund_rejected",
        statusHistory: [
          ...MOCK_ORDER_DETAIL.statusHistory,
          {
            status: "refund_rejected",
            changedAt: new Date(),
            changedBy: "admin",
            notes: `${payload.reason}${payload.notes ? ` - ${payload.notes}` : ""}`,
          },
        ],
        message: "Order declined successfully",
      };
    }

    const res = await apiCall.post<AdminOrderActionResponse>(
      `/admin/orders/${id}/decline`,
      payload
    );
    return res.data;
  },

  /**
   * RA-45: Get order issues list (dispute/refund orders)
   */
    getIssues: async (filters?: OrderIssuesFilters): Promise<OrderIssuesResponse> => {
    if (USE_MOCK) {
      await mockDelay(400);

      let filteredData = [...MOCK_ORDER_ISSUES_ITEMS];

      if (filters?.search) {
        const searchLower = filters.search.toLowerCase();
        filteredData = filteredData.filter((issue) =>
          issue.orderNumber.toLowerCase().includes(searchLower)
        );
      }

      const page = filters?.page || 1;
      const limit = filters?.limit || 20;
      const start = (page - 1) * limit;
      const paginatedData = filteredData.slice(start, start + limit);

      return {
        data: paginatedData,
        pagination: {
          page,
          limit,
          total: filteredData.length,
          hasNext: start + limit < filteredData.length,
        },
      };
    }

    const res = await apiCall.get<OrderIssuesResponse>("/admin/orders/issues", {
      params: filters,
    });
    return res.data;
  },

  /**
   * Helper: Get single issue detail (uses getDetail internally)
   */
  getIssueDetail: async (id: string): Promise<OrderIssueListItem | null> => {
    if (USE_MOCK) {
      await mockDelay(200);
      return (
        MOCK_ORDER_ISSUES_ITEMS.find((issue) => issue._id === id) || null
      );
    }

    // Untuk real BE, bisa pakai endpoint yang sama dengan getDetail
    // atau endpoint khusus issues
    const detail = await orderService.getDetail(id);

    // Convert AdminOrderDetail ke OrderIssueListItem
    if (
      detail.refund ||
      detail.cancellation ||
      [
        "refund_requested",
        "refund_approved",
        "refund_rejected",
        "fully_refunded",
        "partially_refunded",
        "under_review",
        "appeal_requested",
      ].includes(detail.status)
    ) {
      return {
        _id: detail._id,
        orderNumber: detail.orderNumber,
        requestDate: detail.cancellation?.cancelledAt || detail.createdAt,
        cancelledBy: detail.cancellation?.cancelledBy || "buyer",
        cancellationReason:
          detail.cancellation?.reason ||
          detail.refund?.reason ||
          "No reason provided",
        status: detail.status as OrderIssueListItem["status"],
        totalRefund: detail.refund?.refundAmount || detail.pricing.orderTotal,
        requiresAction: detail.status === "under_review",
      };
    }

    return null;
  },
};