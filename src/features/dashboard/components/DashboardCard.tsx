"use client"

import Select from "@/components/form/Select";
import { DownloadIcon, GroupIcon } from "@/icons";
import { DashboardMetricCard } from "@/features/dashboard/components/DashboardMetricCard";
import { useGetDashboardStats } from "../hooks/useDashboard";
import { getDeltaProps } from "./getDeltaProps";
import { useMemo } from "react";
import { StatRange } from "@/service/dashboardService";
import { useQueryParam } from "@/hooks/useQueryParam";

const RANGE_OPTIONS = [
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 3 months", value: "3m" },
  { label: "Last 1 year", value: "1y" },
] satisfies { label: string; value: StatRange }[];

const RANGE_LABEL: Record<StatRange, string> = {
  "7d": "Vs last 7 days",
  "30d": "Vs last 30 days",
  "3m": "Vs last 3 months",
  "1y": "Vs last year",
};

export const DashbaordMetricCard = () => {
  const [range, setRange] = useQueryParam<StatRange>("range", {
    defaultValue: "7d",
  });


  const { data, error } = useGetDashboardStats({
    query: { range },
    config: {
      select: (d) => d.data,
    },
  });


  const cards = useMemo(() => [
    {
      icon: <GroupIcon className="text-gray-800 size-6 dark:text-white/90" />,
      label: "Total Users",
      value: data?.users.total ?? 0,
      deltaProps: getDeltaProps(data?.users.delta ?? null),
    },
    {
      icon: <DownloadIcon className="text-gray-800 dark:text-white/90" />,
      label: "Total Downloads (Not Implemented)",
      value: data?.downloads.total ?? 0,
      deltaProps: getDeltaProps(data?.downloads.delta ?? null),
    },
    {
      icon: null,
      label: "Total Orders",
      value: data?.orders.total ?? 0,
      deltaProps: getDeltaProps(data?.orders.delta ?? null),
      topRight: <Select
        options={RANGE_OPTIONS}
        onChange={(val) => setRange(val as StatRange)}
        defaultValue={range ?? '7d'}
      />
    },
  ], [data, setRange]);

  if (error) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-12">
        <div className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">
          Gagal memuat data dashboard
        </div>
        <div className="text-gray-500 dark:text-gray-400 text-sm">
          {error.message || "Terjadi kesalahan saat mengambil data."}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6">
      {cards.map(({ icon, label, value, deltaProps, topRight }) => (
        <DashboardMetricCard
          key={label}
          icon={icon}
          label={label}
          value={value}
          badgeIcon={deltaProps.badgeIcon}
          delta={deltaProps.delta}
          badgeColor={deltaProps.badgeColor}
          badgeDescription={RANGE_LABEL[range]}
          topRight={topRight}
        />
      ))}
    </div>
  );
};