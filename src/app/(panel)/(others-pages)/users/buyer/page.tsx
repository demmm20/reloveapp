// src/app/(panel)/(others-pages)/users/buyer/page.tsx

import { Metadata } from "next";
import { BuyerTable } from "@/components/user-management/BuyerTable";

export const metadata: Metadata = {
  title: "Buyer | Relove Admin",
};

export default function BuyerPage() {
  return <BuyerTable />;
}
