import { QueryOptionType } from "@/lib/reactQuery";
import {
  dashboardService,
  GetStatsQueryOption,
} from "@/service/dashboardService";
import { useQuery } from "@tanstack/react-query";

type UseGetDashboardStatsOptions<TData> = {
  query?: GetStatsQueryOption;
  config?: QueryOptionType<typeof dashboardService.getStats, TData>;
};

type UseGetOrdersOverTimeOptions<TData> = QueryOptionType<
  typeof dashboardService.getOrdersOverTime,
  TData
>;

export const dashbaordKey = {
  base: ["dashboard"] as const,
  getStats: (q?: GetStatsQueryOption) =>
    [...dashbaordKey.base, "stats", q] as const,
  getOrdersOverTime: () => [...dashbaordKey.base, "orders-over-time"] as const,
};

export const useGetDashboardStats = <
  TData = ReturnType<typeof dashboardService.getStats>,
>(
  options?: UseGetDashboardStatsOptions<TData>,
) => {
  const { query = {}, config = {} } = options ?? {};

  return useQuery({
    queryKey: dashbaordKey.getStats(query),
    queryFn: () => dashboardService.getStats(query),
    ...config,
  });
};

export const useGetOrdersOverTime = <
  TData = ReturnType<typeof dashboardService.getOrdersOverTime>,
>(
  config: UseGetOrdersOverTimeOptions<TData> = {},
) => {
  return useQuery({
    queryKey: dashbaordKey.getOrdersOverTime(),
    queryFn: dashboardService.getOrdersOverTime,
    ...config,
  });
};
