import type { Metadata } from "next";
import { DashboardStatsGrid } from "@/features/dashboard/components/DashboardStatsGrid";
import OrdersOverTimeChart from "@/features/dashboard/components/OrdersOverTimeChart";
import MonthlyTargetCard from "@/features/dashboard/components/MonthlyTargetCard";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "This is Relove Admin Panel",
};

export default function DashboardPage() {

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-6 h-full">
      <div className="col-span-12">
        <DashboardStatsGrid />
      </div>


      <div className="col-span-12 grid grid-cols-1 xl:grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 xl:col-span-8">
          <OrdersOverTimeChart />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <MonthlyTargetCard />
        </div>
      </div>
    </div>
  );
}
