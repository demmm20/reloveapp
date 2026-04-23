import { apiCall } from "@/lib/axios";
import { FixedLengthArr } from "@/utils/fixedLengthArr";

const BASE = "/admin/dashboard";

type BaseRes<ResData> = {
  message: string;
  data: ResData;
};

type Metric = {
  total: number;
  delta: number | null;
};

export type DashboardStatsResponse = {
  users: Metric;
  orders: Metric;
  downloads: Metric;
};

export type StatRange = "7d" | "30d" | "3m" | "1y";

export type GetStatsQueryOption = {
  range?: StatRange;
};

export type OrdersOverTimeResponse = {
  currentYear: number;
  previousYear: number;
  current: FixedLengthArr<number, 12>;
  previous: FixedLengthArr<number, 12>;
};

export type MonthlyTargetResponse = {
  monthlyTarget: number;
  actualRevenue: number;
  todaysRevenue: number;
  progress: number; // percent 0–100, capped. actualRevenue / monthlyTarget * 100.
};

export const dashboardService = {
  getStats: (query?: GetStatsQueryOption) =>
    apiCall
      .get<BaseRes<DashboardStatsResponse>>(`${BASE}/stats`, {
        params: query,
      })
      .then((res) => res.data),

  getOrdersOverTime: () =>
    apiCall
      .get<BaseRes<OrdersOverTimeResponse>>(`${BASE}/orders-over-time`)
      .then((res) => res.data),

  getMonthlyTarget: () =>
    apiCall
      .get<BaseRes<MonthlyTargetResponse>>(`${BASE}/monthly-target`)
      .then((res) => res.data),
};
