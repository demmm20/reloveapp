import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { brandRequestService } from "@/service/brandRequestService";
import type {
  ApproveBrandRequestPayload,
  BrandRequestFilters,
  RejectBrandRequestPayload,
} from "@/types/catalog";

export const brandRequestKeys = {
  all: ["brand-requests"] as const,
  list: (filters: BrandRequestFilters) =>
    ["brand-requests", "list", filters] as const,
  detail: (id: string) => ["brand-requests", "detail", id] as const,
  stats: () => ["brand-requests", "stats"] as const,
};

export function useBrandRequests(filters: BrandRequestFilters) {
  return useQuery({
    queryKey: brandRequestKeys.list(filters),
    queryFn: () => brandRequestService.list(filters),
    staleTime: 30_000,
  });
}

export function useBrandRequestStats() {
  return useQuery({
    queryKey: brandRequestKeys.stats(),
    queryFn: () => brandRequestService.stats(),
    staleTime: 60_000,
  });
}

export function useBrandRequestDetail(id: string | null | undefined) {
  return useQuery({
    queryKey: brandRequestKeys.detail(id ?? ""),
    queryFn: () => brandRequestService.detail(id as string),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useApproveBrandRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ApproveBrandRequestPayload }) =>
      brandRequestService.approve(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandRequestKeys.all });
      // Approval creates a brand → refresh brand list/queries too.
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}

export function useRejectBrandRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RejectBrandRequestPayload }) =>
      brandRequestService.reject(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandRequestKeys.all });
    },
  });
}
