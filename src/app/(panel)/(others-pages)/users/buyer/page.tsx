import type { Metadata } from "next";
import BuyerPageClient from "./BuyerPageClient";

export const metadata: Metadata = {
  title: "Buyer | Relove Admin",
};

export default function BuyerPage() {
  return <BuyerPageClient />;
}
