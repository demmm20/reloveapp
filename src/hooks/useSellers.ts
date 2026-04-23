import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { getSellerDetail, getSellerList } from "@/service/sellerService";
import type {
  SellerDetail,
  SellerListResponse,
  SellerSort,
} from "@/types/seller";
import { SELLER_PAGE_SIZE } from "@/constants/seller";
import { useDebouncedValue } from "./useDebouncedValue";

export const sellerKeys = {
  all: ["sellers"] as const,
  lists: () => [...sellerKeys.all, "list"] as const,
  list: (filters: {
    q: string;
    sort: SellerSort;
    page: number;
    limit: number;
  }) => [...sellerKeys.lists(), filters] as const,
  details: () => [...sellerKeys.all, "detail"] as const,
  detail: (id: string) => [...sellerKeys.details(), id] as const,
};

export const useSellers = (
  search: string,
  sort: SellerSort,
  page: number,
  limit: number = SELLER_PAGE_SIZE,
): UseQueryResult<SellerListResponse> => {
  const debouncedSearch = useDebouncedValue(search, 400);

  return useQuery({
    queryKey: sellerKeys.list({ q: debouncedSearch, sort, page, limit }),
    queryFn: () =>
      getSellerList({
        q: debouncedSearch || undefined,
        sort,
        page,
        limit,
      }),
    staleTime: 30_000,
  });
};

export const useSellerDetail = (
  id: string | null,
): UseQueryResult<SellerDetail> => {
  return useQuery({
    queryKey: sellerKeys.detail(id ?? ""),
    queryFn: () => getSellerDetail(id as string),
    enabled: !!id,
    staleTime: 60_000,
  });
};
