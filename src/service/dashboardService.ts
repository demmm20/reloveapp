import { apiCall } from "@/lib/axios";

const BASE = "/admin/users/dashboard";

type Metric = {
  total: number;
  delta: number | null;
};

export type DashboardStatsResponse = {
  message: string;
  data: {
    users: Metric;
    orders: Metric;
    downloads: Metric;
  };
};

export type StatRange = "7d" | "30d" | "3m" | "1y";

export type GetStatsQueryOption = {
  range?: StatRange;
};

export const dashboardService = {
  getStats: (q?: GetStatsQueryOption) =>
    apiCall
      .get<DashboardStatsResponse>(`${BASE}/stats`, {
        params: q,
      })
      .then((res) => res.data),
};
