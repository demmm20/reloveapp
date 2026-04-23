import type { Metadata } from "next";
import CategoriesContent from "@/components/catalog/categories/CategoriesContent";

export const metadata: Metadata = {
  title: "Relove Admin | Catalog — Categories",
  description: "Kelola semua kategori produk Relove",
};

export default function CatalogCategoriesPage() {
  return <CategoriesContent />;
}