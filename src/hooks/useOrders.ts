// src/hooks/useOrders.ts
// React Query hooks untuk Epic RA-41 Order Management
// Pola mengikuti useBanners.ts

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderService } from "@/service/orderService";
import type {
  ApproveOrderPayload,
  DeclineOrderPayload,
  OrderListFilters,
} from "@/types/order/order";

// ============================================
// Query Key Factory (WAJIB)
// ============================================

export const orderKeys = {
  all: ["orders"] as const,
  overview: (year?: number) => ["orders", "overview", { year }] as const,
  list: (filters: OrderListFilters) => ["orders", "list", filters] as const,
  detail: (id: string) => ["orders", "detail", id] as const,
  issues: (filters?: Record<string, unknown>) =>
    ["orders", "issues", filters] as const,
  issueDetail: (id: string) => ["orders", "issue", "detail", id] as const,
};

// ============================================
// Query Hooks
// ============================================

/**
 * RA-42: Get order overview statistics
 * staleTime: 5 menit (stats tidak berubah cepat)
 */
export function useOrderOverview(year?: number) {
  return useQuery({
    queryKey: orderKeys.overview(year),
    queryFn: () => orderService.getOverview(year),
    staleTime: 5 * 60 * 1000, // 5 menit
  });
}

/**
 * RA-43: Get paginated list of orders
 * staleTime: 30 detik
 */
export function useOrdersList(filters: OrderListFilters = {}) {
  return useQuery({
    queryKey: orderKeys.list(filters),
    queryFn: () => orderService.getList(filters),
    staleTime: 30 * 1000, // 30 detik
    placeholderData: (previousData) => previousData, // Keep previous data while fetching
  });
}

/**
 * RA-44: Get single order detail
 * staleTime: 0 (selalu fresh)
 */
export function useOrderDetail(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => orderService.getDetail(id),
    staleTime: 0, // Selalu fresh
    enabled: options?.enabled ?? true,
  });
}

/**
 * RA-45: Get order issues list
 */
export function useOrderIssues(filters?: {
  page?: number;
  limit?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}) {
  return useQuery({
    queryKey: orderKeys.issues(filters),
    queryFn: () => orderService.getIssues(filters),
    staleTime: 30 * 1000,
  });
}

/**
 * RA-45: Get single issue detail
 */
export function useOrderIssueDetail(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: orderKeys.issueDetail(id),
    queryFn: () => orderService.getIssueDetail(id),
    staleTime: 0,
    enabled: options?.enabled ?? true,
  });
}

// ============================================
// Mutation Hooks
// ============================================

/**
 * RA-49: Approve order (refund/dispute)
 */
export function useApproveOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: ApproveOrderPayload }) =>
      orderService.approve(id, payload),
    onSuccess: (data, variables) => {
      // Invalidate affected queries
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ["orders", "issues"] });
    },
  });
}

/**
 * RA-49: Decline order (refund/dispute)
 */
export function useDeclineOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: DeclineOrderPayload }) =>
      orderService.decline(id, payload),
    onSuccess: (data, variables) => {
      // Invalidate affected queries
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ["orders", "issues"] });
    },
  });
}

/**
 * RA-48: Download invoice (trigger browser download)
 * Ini bukan mutation React Query, tapi utility function
 */
export function useDownloadInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orderService.downloadInvoice(id),
    onSuccess: (blob, id) => {
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
  });
}

// ============================================
// Helper Hooks untuk Prefetch
// ============================================

/**
 * Prefetch order detail saat hover link
 */
export function usePrefetchOrderDetail() {
  const queryClient = useQueryClient();

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: orderKeys.detail(id),
      queryFn: () => orderService.getDetail(id),
      staleTime: 0,
    });
  };
}