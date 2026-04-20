import { QueryOptionType } from "@/lib/reactQuery";
import {
  dashboardService,
  DashboardStatsResponse,
  GetStatsQueryOption,
} from "@/service/dashboardService";
import { useQuery } from "@tanstack/react-query";

type UseGetDashboardStatsOptions<TData> = {
  query?: GetStatsQueryOption;
  config?: QueryOptionType<typeof dashboardService.getStats, TData>;
};

export const dashbaordKey = {
  base: ["dashboard"] as const,
  getStats: (q?: GetStatsQueryOption) =>
    [...dashbaordKey.base, "stats", q] as const,
};

export const useGetDashboardStats = <TData = DashboardStatsResponse>(
  options?: UseGetDashboardStatsOptions<TData>,
) => {
  const { query = {}, config = {} } = options ?? {};

  return useQuery({
    queryKey: dashbaordKey.getStats(query),
    queryFn: () => dashboardService.getStats(query),
    ...config,
  });
};
