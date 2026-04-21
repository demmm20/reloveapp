import { useQuery } from "@tanstack/react-query";
import { getSellerList } from "@/service/sellerService";
import { useDebouncedValue } from "./useDebouncedValue";
import { SELLER_PAGE_SIZE } from "@/constants/seller";

export const sellerKeys = {
  all: ["sellers"] as const,
  lists: () => [...sellerKeys.all, "list"] as const,
  list: (filters: { q: string; page: number; limit: number }) =>
    [...sellerKeys.lists(), filters] as const,
};

export const useSellers = (search: string, page: number, limit: number = SELLER_PAGE_SIZE) => {
  const debouncedSearch = useDebouncedValue(search, 400);

  return useQuery({
    queryKey: sellerKeys.list({ q: debouncedSearch, page, limit }),
    queryFn: () =>
      getSellerList({
        q: debouncedSearch || undefined,
        page,
        limit,
      }),
    staleTime: 30_000,
  });
};