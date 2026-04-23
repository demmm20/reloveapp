import { useQuery } from "@tanstack/react-query";
import { sellerVerificationKeys } from "@/constants/sellerVerification";
import { getSellerRegistrationIdentity } from "@/service/sellerVerificationService";

export const useSellerIdentity = (userId: string | null, isOpen: boolean) => {
  return useQuery({
    queryKey: sellerVerificationKeys.detail(userId || ""),
    queryFn: () => getSellerRegistrationIdentity(userId!),
    enabled: !!userId && isOpen,
    staleTime: 60_000,
  });
};
