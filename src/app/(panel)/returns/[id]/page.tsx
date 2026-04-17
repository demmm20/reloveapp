import type { Metadata } from "next";
import ReturnDetailPageClient from "./ReturnDetailPageClient";

export const metadata: Metadata = {
  title: "Return Detail",
};

export default function ReturnDetailPage() {
  return <ReturnDetailPageClient />;
}
