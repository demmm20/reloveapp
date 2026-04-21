import type { Metadata } from "next";
import { EcommerceMetrics } from "@/components/ecommerce/EcommerceMetrics";
import MonthlyTarget from "@/components/ecommerce/MonthlyTarget";
import OrdersOverTimeChart from "@/features/dashboard/components/OrdersOverTimeChart";


export const metadata: Metadata = {
  title:
    "Relove Admin | Dashboard",
  description: "This is Relove Admin Panel",
};

export default function Ecommerce() {

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-6 h-full">
      <div className="col-span-12">
        <EcommerceMetrics />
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
