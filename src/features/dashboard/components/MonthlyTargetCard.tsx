"use client";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useGetMonthlyTarget } from "../hooks/useDashboard";
import { formatCurrency } from "@/features/dashboard/utils";
import { useTheme } from "@/context/ThemeContext";
import { useGetMe } from "@/features/auth/hooks/useGetMe";
import { parseMeProfile } from "@/service/authService";

// Must mirror @AdminRoles on GET /admin/dashboard/monthly-target.
// Non-matching roles would otherwise receive a 403 and render a broken card.
const MONTHLY_TARGET_ROLES = ["superadmin", "admin"] as const;

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

type ProgressStatus = {
  badgeClass: string;
  copy: string;
};

const getProgressStatus = (progress: number): ProgressStatus => {
  if (progress >= 70) {
    return {
      badgeClass:
        "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500",
      copy: "Keep up your good work!",
    };
  }
  if (progress >= 30) {
    return {
      badgeClass:
        "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500",
      copy: "Making progress — keep going.",
    };
  }
  return {
    badgeClass:
      "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500",
    copy: "Keep pushing to hit your target!",
  };
};

export default function MonthlyTargetCard() {
  const { theme } = useTheme();
  const { data: meData } = useGetMe();
  const profile = meData ? parseMeProfile(meData) : null;
  const canView =
    !!profile &&
    (MONTHLY_TARGET_ROLES as readonly string[]).includes(profile.adminRole);

  const { data, isPending, isError, error } = useGetMonthlyTarget({
    enabled: canView,
    select: (d) => d.data,
  });

  const progress = data?.progress ?? 0;
  const status = getProgressStatus(progress);

  const options: ApexOptions = useMemo(
    () => ({
      colors: ["#465FFF"],
      chart: {
        fontFamily: "Outfit, sans-serif",
        type: "radialBar",
        height: 330,
        sparkline: { enabled: true },
      },
      plotOptions: {
        radialBar: {
          startAngle: -85,
          endAngle: 85,
          hollow: { size: "80%" },
          track: {
            background: theme === "dark" ? "#1F2937" : "#E4E7EC",
            strokeWidth: "100%",
            margin: 5,
          },
          dataLabels: {
            name: { show: false },
            value: {
              fontSize: "36px",
              fontWeight: "600",
              offsetY: -40,
              color: theme === "dark" ? "#F9FAFB" : "#1D2939",
              formatter: (val) => val + "%",
            },
          },
        },
      },
      fill: { type: "solid", colors: ["#465FFF"] },
      stroke: { lineCap: "round" },
      labels: ["Progress"],
    }),
    [theme],
  );

  if (!canView) return null;

  if (isPending) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-6 animate-pulse">
        <div className="h-5 w-40 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
        <div className="h-4 w-60 bg-gray-200 dark:bg-gray-700 rounded mb-6" />

        <div className="flex justify-center items-center h-[250px]">
          <div className="w-40 h-40 rounded-full bg-gray-200 dark:bg-gray-700" />
        </div>

        <div className="mt-6 h-4 w-2/3 mx-auto bg-gray-200 dark:bg-gray-700 rounded" />

        <div className="flex justify-between mt-8 gap-4">
          <div className="flex-1 h-10 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="flex-1 h-10 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="flex-1 h-10 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-6 flex flex-col items-center justify-center min-h-[300px]">
        <p className="text-red-500 font-semibold mb-2">
          Failed to load monthly target
        </p>
        <p className="text-gray-500 text-sm">
          {error?.message || "Something went wrong"}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="px-5 pt-5 bg-white shadow-default rounded-2xl pb-11 dark:bg-gray-900 sm:px-6 sm:pt-6">
        <div className="flex justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Monthly Target
            </h3>
            <p className="mt-1 font-normal text-gray-500 text-theme-sm dark:text-gray-400">
              Target you've set for each month
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="max-h-[330px]" id="chartDarkStyle">
            <ReactApexChart
              options={options}
              series={[progress]}
              type="radialBar"
              height={330}
            />
          </div>
          <span
            className={`absolute left-1/2 top-full -translate-x-1/2 -translate-y-[95%] rounded-full px-3 py-1 text-xs font-medium ${status.badgeClass}`}
          >
            {progress}%
          </span>
        </div>

        <p className="mx-auto mt-10 w-full max-w-[380px] text-center text-sm text-gray-500 sm:text-base">
          You earn {formatCurrency(data?.todaysRevenue ?? 0)} today.{" "}
          {status.copy}
        </p>
      </div>

      <div className="flex items-center justify-center gap-5 px-6 py-3.5 sm:gap-8 sm:py-5">
        <div>
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Target
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {formatCurrency(data?.monthlyTarget ?? 0)}
          </p>
        </div>

        <div className="w-px bg-gray-200 h-7 dark:bg-gray-800" />

        <div>
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Revenue
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {formatCurrency(data?.actualRevenue ?? 0)}
          </p>
        </div>

        <div className="w-px bg-gray-200 h-7 dark:bg-gray-800" />

        <div>
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Today
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {formatCurrency(data?.todaysRevenue ?? 0)}
          </p>
        </div>
      </div>
    </div>
  );
}