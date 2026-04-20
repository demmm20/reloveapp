import type { Metadata } from "next";
import ReturnsPageClient from "./ReturnsPageClient";

export const metadata: Metadata = {
  title: "Returns",
};

export default function ReturnsPage() {
  return <ReturnsPageClient />;
}
