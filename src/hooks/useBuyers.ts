import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { getBuyerDetail, getBuyerList } from "@/service/buyerService";
import type {
  BuyerDetail,
  BuyerListResponse,
  BuyerSort,
} from "@/types/buyer";
import { useDebouncedValue } from "./useDebouncedValue";

export const buyerKeys = {
  all: ["buyers"] as const,
  lists: () => [...buyerKeys.all, "list"] as const,
  list: (filters: {
    q: string;
    sort: BuyerSort;
    page: number;
    limit: number;
  }) => [...buyerKeys.lists(), filters] as const,
  details: () => [...buyerKeys.all, "detail"] as const,
  detail: (id: string) => [...buyerKeys.details(), id] as const,
};

export const useBuyers = (
  search: string,
  sort: BuyerSort,
  page: number,
  limit: number,
): UseQueryResult<BuyerListResponse> => {
  const debouncedSearch = useDebouncedValue(search, 400);

  return useQuery({
    queryKey: buyerKeys.list({ q: debouncedSearch, sort, page, limit }),
    queryFn: () =>
      getBuyerList({
        q: debouncedSearch || undefined,
        sort,
        page,
        limit,
      }),
    staleTime: 30_000,
  });
};

export const useBuyerDetail = (
  id: string | null,
): UseQueryResult<BuyerDetail> => {
  return useQuery({
    queryKey: buyerKeys.detail(id ?? ""),
    queryFn: () => getBuyerDetail(id as string),
    enabled: !!id,
    staleTime: 60_000,
  });
};
