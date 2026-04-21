import type { Metadata } from "next";
import MonthlyTarget from "@/components/ecommerce/MonthlyTarget";
import { DashbaordMetricCard } from "@/features/dashboard/components/DashboardCard";
import OrdersOverTimeChart from "@/features/dashboard/components/OrdersOverTimeChart";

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
          <OrdersOverTimeChart />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <MonthlyTarget />
        </div>
      </div>
    </div>
  );
}
