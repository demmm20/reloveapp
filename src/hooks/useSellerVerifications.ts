import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { sellerVerificationKeys } from "@/constants/sellerVerification";
import {
  getSellerRegistrationList,
  approveSellerRegistration,
  rejectSellerRegistration,
} from "@/service/sellerVerificationService";
import type { DateRangeValue } from "@/constants/sellerVerification";
import { SELLER_VERIFICATION_PAGE_SIZE } from "@/constants/sellerVerification";

export const useSellerVerifications = (
  search: string,
  dateRange: DateRangeValue,
  page: number,
) => {
  const debouncedSearch = useDebouncedValue(search, 400);

  return useQuery({
    queryKey: sellerVerificationKeys.list({
      q: debouncedSearch,
      dateRange,
      page,
      limit: SELLER_VERIFICATION_PAGE_SIZE,
    }),
    queryFn: () =>
      getSellerRegistrationList({
        q: debouncedSearch || undefined,
        dateRange,
        page,
        limit: SELLER_VERIFICATION_PAGE_SIZE,
      }),
    staleTime: 30_000,
  });
};

export const useApproveSeller = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => approveSellerRegistration(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sellerVerificationKeys.lists(),
      });
    },
  });
};

export const useRejectSeller = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
      rejectSellerRegistration(userId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sellerVerificationKeys.lists(),
      });
    },
  });
};
