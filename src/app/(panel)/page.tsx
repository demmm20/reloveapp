import type { Metadata } from "next";
import MonthlyTarget from "@/components/ecommerce/MonthlyTarget";
import StatisticsChart from "@/components/ecommerce/StatisticsChart";
import { DashbaordMetricCard } from "@/features/dashboard/components/DashboardCard";

export const metadata: Metadata = {
  title:
    "Dashboard",
};

export default function DashboardPage() {

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-6 h-full">
      <div className="col-span-12">
        <DashbaordMetricCard />
      </div>


      <div className="col-span-12 grid grid-cols-1 xl:grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 xl:col-span-8">
          <StatisticsChart />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <MonthlyTarget />
        </div>
      </div>
    </div>
  );
}
