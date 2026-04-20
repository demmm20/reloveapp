import { Metadata } from "next";
import OrdersOverviewContent from "@/components/orders/OrdersOverviewContent";

export const metadata: Metadata = {
  title: "Orders Overview - Relove Admin",
  description: "Monitor order statistics and trends on Relove platform",
};

export default function OrdersOverviewPage() {
  return <OrdersOverviewContent />;
}