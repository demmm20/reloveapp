import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Banner,
  CreateBannerPayload,
  UpdateBannerPayload,
  bannerService,
} from "@/service/bannerService";

// ─── Query key factory ────────────────────────────────────────────────────────

export const getBannersQueryKey = () => ["banners"] as const;

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useBanners() {
  return useQuery({
    queryKey: getBannersQueryKey(),
    queryFn: bannerService.getAll,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBannerPayload) => bannerService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: getBannersQueryKey() }),
  });
}

export function useUpdateBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBannerPayload }) =>
      bannerService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: getBannersQueryKey() }),
  });
}

export function useReorderBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, order }: { id: string; order: number }) =>
      bannerService.update(id, { order }),
    // On error, refetch to restore server order (optimistic local state will be blown away)
    onSettled: () => qc.invalidateQueries({ queryKey: getBannersQueryKey() }),
  });
}

export function useDeleteBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bannerService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: getBannersQueryKey() }),
  });
}

export type UseBannersReturn = ReturnType<typeof useBanners>;
export type UseCreateBannerReturn = ReturnType<typeof useCreateBanner>;
export type UseUpdateBannerReturn = ReturnType<typeof useUpdateBanner>;
export type UseDeleteBannerReturn = ReturnType<typeof useDeleteBanner>;

// Re-export Banner type so callers don't need to import from the service
export type { Banner };
