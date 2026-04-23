import type { Metadata } from "next";
import BrandsContent from "@/components/catalog/brands/BrandsContent";

export const metadata: Metadata = {
  title: "Relove Admin | Catalog — Brands",
  description: "Kelola semua brand di platform Relove",
};

export default function CatalogBrandsPage() {
  return <BrandsContent />;
}