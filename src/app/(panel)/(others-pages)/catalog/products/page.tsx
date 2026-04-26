import type { Metadata } from "next";
import ProductsContent from "@/components/catalog/products/ProductsContent";

export const metadata: Metadata = {
  title: "Relove Admin | Catalog — Products",
  description: "Kelola semua produk dari seluruh seller",
};

export default function CatalogProductsPage() {
  return <ProductsContent />;
}