import type { Metadata } from "next";
import ProductsPageClient from "@/components/catalog/products/ProductsPageClient";

export const metadata: Metadata = {
  title: "Relove Admin | Catalog — Products",
  description: "Kelola semua produk dari seluruh seller",
};

export default function CatalogProductsPage() {
  return <ProductsPageClient />;
}