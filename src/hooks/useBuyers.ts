import { useQuery } from "@tanstack/react-query";
import { getBuyerList } from "@/service/buyerService";
import { useDebouncedValue } from "./useDebouncedValue";

export const buyerKeys = {
  all: ["buyers"] as const,
  lists: () => [...buyerKeys.all, "list"] as const,
  list: (filters: { q: string; page: number; limit: number }) =>
    [...buyerKeys.lists(), filters] as const,
};

export const useBuyers = (search: string, page: number, limit: number) => {
  const debouncedSearch = useDebouncedValue(search, 400);

  return useQuery({
    queryKey: buyerKeys.list({ q: debouncedSearch, page, limit }),
    queryFn: () =>
      getBuyerList({
        q: debouncedSearch || undefined,
        page,
        limit,
      }),
    staleTime: 30_000,
  });
};