"use client";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";
import { useMemo } from "react";
import { useGetOrdersOverTime } from "../hooks/useDashboard";
import { ChartTabs } from "./ChartTabs";
import { useQueryParam } from "@/hooks/useQueryParam";
import { toQuarterly } from "../utils";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
] as const

const QUARTERLY = ["Q1", "Q2", "Q3", "Q4"] as const

const TABS = ["monthly", "quarterly", "annually"] as const;

type Tab = (typeof TABS)[number];

export default function OrdersOverTimeChart() {

  const { data, isPending, isError } = useGetOrdersOverTime({
    select: (d) => d.data,
  });

  const [chartTab, setChartTab] = useQueryParam<Tab>("chart-tab", {
    defaultValue: "monthly",
  });

  const LABELS = useMemo(() => ({
    monthly: MONTHS,
    quarterly: QUARTERLY,
    annually: [String(data?.previousYear ?? ""), String(data?.currentYear ?? "")],
  }), [data?.currentYear, data?.previousYear]);

  const chartData = useMemo(() => {
    const current = data?.current ?? Array(12).fill(0);
    const previous = data?.previous ?? Array(12).fill(0);

    if (chartTab === "quarterly") {
      return { current: toQuarterly(current), previous: toQuarterly(previous) };
    }

    if (chartTab === "annually") {
      return {
        current: [current.reduce((a, b) => a + b, 0)],
        previous: [previous.reduce((a, b) => a + b, 0)],
      };
    }

    return { current, previous };
  }, [data, chartTab]);

  const options: ApexOptions = useMemo(() => ({
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "left",
    },
    colors: ["#465FFF", "#9CB9FF"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: 310,
      type: "line",
      toolbar: { show: false },
    },
    stroke: {
      curve: "straight",
      width: [2, 2],
    },
    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
      },
    },
    markers: {
      size: 0,
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: { size: 6 },
    },
    grid: {
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    dataLabels: { enabled: false },
    tooltip: {
      enabled: true,
      x: { format: "MMM" },
    },
    xaxis: {
      type: "category",
      categories: LABELS[chartTab],
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: "12px",
          colors: ["#6B7280"],
        },
      },
      title: {
        text: "",
        style: { fontSize: "0px" },
      },
    },
  }), [chartTab, LABELS]);

  const series = useMemo(() => [
    {
      name: String(data?.currentYear ?? "This Year"),
      data: chartData.current,
    },
    {
      name: String(data?.previousYear ?? "Last Year"),
      data: chartData.previous,
    },
  ], [chartData, data?.currentYear, data?.previousYear]);

  if (isPending) {
    return (
      <div className="rounded-2xl border h-full border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6 flex items-center justify-center min-h-[310px]">
        <span className="text-gray-500 dark:text-gray-400">Loading chart...</span>
      </div>
    );
  }
  if (isError) {
    return (
      <div className="rounded-2xl border h-full border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6 flex items-center justify-center min-h-[310px]">
        <span className="text-red-500">Failed to load chart data.</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border h-full border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:justify-between">
        <div className="w-full">
          <h3 className="text-lg text-gray-800 dark:text-white/90">
            Orders Over Time
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            {`Analyze order trends by ${chartTab}`}
          </p>
        </div>
        <div className="flex items-center gap-3 sm:justify-end">

          <ChartTabs
            value={chartTab}
            onChange={setChartTab}
            options={[
              { label: "Monthly", value: "monthly" },
              { label: "Quarterly", value: "quarterly" },
              { label: "Annually", value: "annually" },
            ]}
          />
        </div>
      </div>


      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="min-w-[1000px] xl:min-w-full">
          <Chart options={options} series={series} type="area" height={310} />
        </div>
      </div>
    </div>
  );
}