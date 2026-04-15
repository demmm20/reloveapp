import type { Metadata } from "next";
import BrandsPageClient from "@/components/catalog/brands/BrandsPageClient";

export const metadata: Metadata = {
  title: "Relove Admin | Catalog — Brands",
  description: "Kelola semua brand di platform Relove",
};

export default function CatalogBrandsPage() {
  return <BrandsPageClient />;
}