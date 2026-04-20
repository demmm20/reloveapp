"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useTheme } from "@/context/ThemeContext";
import {
  ShoppingBag,
  CalendarDays,
  CheckCircle,
  ChevronDown,
  ArrowRight,
  RotateCw,
} from "lucide-react";
import { ArrowUpIcon, ArrowDownIcon } from "@/icons";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import { useOrderOverview } from "@/hooks/useOrders";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const formatNumber = (value: number): string => {
  return value.toLocaleString("id-ID");
};

const formatDelta = (delta: number): string => {
  return `${delta >= 0 ? "+" : "-"}${Math.abs(delta).toFixed(1)}%`;
};

const DeltaBadge = ({ delta }: { delta: number }) => {
  const isPositive = delta >= 0;
  return (
    <Badge color={isPositive ? "success" : "error"}>
      {isPositive ? <ArrowUpIcon /> : <ArrowDownIcon />}
      {formatDelta(delta)}
    </Badge>
  );
};

interface KPICardProps {
  title: string;
  value: number;
  delta: number;
  deltaLabel: string;
  icon: React.ReactNode;
  variant?: "default" | "completed";
  onViewOrders?: () => void;
}

const KPICard = ({
  title,
  value,
  delta,
  deltaLabel,
  icon,
  variant = "default",
  onViewOrders,
}: KPICardProps) => {
  if (variant === "completed") {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 md:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
            {icon}
          </div>
        </div>
        <div className="mt-5">
          <span className="text-sm text-gray-500 dark:text-gray-400">{title}</span>
          <div className="flex items-center gap-3 mt-1">
            <h4 className="font-bold text-gray-800 text-title-sm dark:text-white/90">
              {formatNumber(value)}
            </h4>
            <DeltaBadge delta={delta} />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{deltaLabel}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          endIcon={<ArrowRight size={16} />}
          onClick={onViewOrders}
          className="w-full mt-4"
        >
          Orders List
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 md:p-6">
      <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
        {icon}
      </div>
      <div className="flex justify-between mt-5 flex-col gap-4">
        <div>
          <span className="text-sm text-gray-500 dark:text-gray-400">{title}</span>
          <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
            {formatNumber(value)}
          </h4>
        </div>
        <div className="flex gap-2">
          <DeltaBadge delta={delta} />
          <div>
            <p className="text-gray-800 dark:text-white/90">{deltaLabel}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const OverviewSkeleton = () => (
  <div className="w-full h-full space-y-2">
    <h1 className="text-2xl font-semibold my-4 dark:text-white">Orders Overview</h1>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 md:p-6 animate-pulse"
        >
          <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          <div className="mt-5 space-y-3">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
          </div>
        </div>
      ))}
    </div>
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 md:p-6 mt-4">
      <div className="h-[350px] bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
    </div>
  </div>
);

const ErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <div className="w-full h-full flex flex-col items-center justify-center min-h-[400px]">
    <div className="text-center space-y-4">
      <p className="text-gray-600 dark:text-gray-400">
        Failed to load overview data
      </p>
      <Button
        variant="outline"
        size="sm"
        startIcon={<RotateCw size={16} />}
        onClick={onRetry}
      >
        Try Again
      </Button>
    </div>
  </div>
);

export default function OrdersOverviewContent() {
  const { theme } = useTheme();
  const router = useRouter();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const { data, isPending, isError, refetch } = useOrderOverview(selectedYear);

  const yearOptions = Array.from({ length: 6 }, (_, i) => currentYear - i);

  const maxChartValue = useMemo(() => {
    if (!data) return 1000;
    const allValues = [
      ...data.chartData.current.map((d) => d.count),
      ...data.chartData.previous.map((d) => d.count),
    ];
    return allValues.length > 0 ? Math.max(...allValues) : 1000;
  }, [data]);

  const yAxisMax = Math.ceil((maxChartValue + 50) / 200) * 200;

  const chartOptions: ApexCharts.ApexOptions = {
    chart: {
      type: "area",
      toolbar: { show: false },
      background: "transparent",
      fontFamily: "inherit",
    },
    xaxis: {
      categories: MONTH_LABELS,
      labels: {
        style: { colors: "#6B7280" },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 0,
      max: yAxisMax,
      tickAmount: 5,
      labels: {
        style: { colors: "#6B7280" },
        formatter: (value) => value.toString(),
      },
    },
    grid: {
      borderColor: "#E5E7EB",
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
    },
    dataLabels: { enabled: false },
    stroke: {
      curve: "smooth",
      width: 2,
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0.1,
        stops: [0, 100],
      },
    },
    colors: ["#3B82F6", "#93C5FD"],
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "right",
      labels: { colors: "#6B7280" },
      markers: {
        size: 5,
        strokeWidth: 0,
      },
    },
    tooltip: {
      theme: "light",
      x: { format: "MMM" },
    },
  };

  const chartSeries = data
    ? [
        {
          name: `${selectedYear}`,
          data: data.chartData.current.map((item) => item.count),
        },
        {
          name: `${selectedYear - 1}`,
          data: data.chartData.previous.map((item) => item.count),
        },
      ]
    : [];

  if (isPending) {
    return <OverviewSkeleton />;
  }

  if (isError || !data) {
    return <ErrorState onRetry={refetch} />;
  }

  return (
    <section className="w-full h-full space-y-2">
      <h1 className="text-2xl font-semibold my-4 dark:text-white">
        Orders Overview
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        <KPICard
          title="Total Orders (This Week)"
          value={data.thisWeek.value}
          delta={data.thisWeek.delta}
          deltaLabel="Vs last week"
          icon={<ShoppingBag className="text-gray-800 size-6 dark:text-white/90" />}
        />

        <KPICard
          title="Total Orders (This Month)"
          value={data.thisMonth.value}
          delta={data.thisMonth.delta}
          deltaLabel="Vs last month"
          icon={<CalendarDays className="text-gray-800 size-6 dark:text-white/90" />}
        />

        <KPICard
          title="Completed Orders"
          value={data.completed.value}
          delta={data.completed.delta}
          deltaLabel="Vs last month"
          icon={<CheckCircle className="text-gray-800 size-6 dark:text-white/90" />}
          variant="completed"
          onViewOrders={() => router.push("/orders/list")}
        />
      </div>

      <div className="mt-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Orders Over Time
            </h3>

            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2 pr-8 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
              >
                {yearOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
          </div>

          <div className="h-[350px] w-full">
            <Chart
              options={chartOptions}
              series={chartSeries}
              type="area"
              height="100%"
              width="100%"
            />
          </div>
        </div>
      </div>
    </section>
  );
}