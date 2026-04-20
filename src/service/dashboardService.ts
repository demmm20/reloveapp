import { apiCall } from "@/lib/axios";

const BASE = "/admin/users/dashboard";

export type DashboardStatsResponse = {
  message: string;
  data: {
    users: {
      total: number;
      delta: number | null;
    };
    orders: {
      total: number;
      delta: number | null;
    };
    downloads: {
      total: number;
      delta: number | null;
    };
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
