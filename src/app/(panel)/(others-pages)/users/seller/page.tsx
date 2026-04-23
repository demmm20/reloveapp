import type { Metadata } from "next";
import SellerContent from "./SellerContent";

export const metadata: Metadata = {
  title: "Seller | Relove Admin",
};

export default function SellerPage() {
  return <SellerContent />;
}
