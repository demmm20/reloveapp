import type { Metadata } from "next";
import CategoriesPageClient from "@/components/catalog/categories/CategoriesPageClient";

export const metadata: Metadata = {
  title: "Relove Admin | Catalog — Categories",
  description: "Kelola semua kategori produk Relove",
};

export default function CatalogCategoriesPage() {
  return <CategoriesPageClient />;
}