import { Metadata } from "next";
import OrdersListContent from "@/components/orders/OrdersListContent";

export const metadata: Metadata = {
  title: "Orders List - Relove Admin",
  description: "View and manage all orders on Relove platform",
};

export default function OrdersListPage() {
  return <OrdersListContent />;
}