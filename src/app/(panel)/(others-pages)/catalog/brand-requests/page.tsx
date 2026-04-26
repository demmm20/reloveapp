import type { Metadata } from "next";
import BrandRequestsContent from "@/components/catalog/brand-requests/BrandRequestsContent";

export const metadata: Metadata = {
  title: "Relove Admin | Catalog — Brand Requests",
  description: "Review brand requests submitted by sellers",
};

export default function CatalogBrandRequestsPage() {
  return <BrandRequestsContent />;
}
