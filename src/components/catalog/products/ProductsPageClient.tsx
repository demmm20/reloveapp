"use client";
import { useState } from "react";
import type { AdminProduct, ProductStatus } from "@/types/catalog";
import { useProducts } from "@/hooks/useProducts";
import ProductsTable from "@/components/catalog/products/ProductsTable";
import ProductDetailPanel from "@/components/catalog/products/ProductsDetailPanel";

export default function ProductsPageClient() {
  const hook = useProducts();
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null);

  const handleSelectProduct = (product: AdminProduct) => {
    // Same row click → close panel (toggle)
    setSelectedProduct((prev) => (prev?._id === product._id ? null : product));
  };

  const handleUpdateVisibility = async (id: string, status: ProductStatus) => {
    await hook.updateVisibility(id, status);
    // Optimistic update: reflect new status in panel immediately
    setSelectedProduct((prev) => (prev?._id === id ? { ...prev, status } : prev));
  };

  const panelOpen = selectedProduct !== null;

  return (
    /**
     * Desktop (md+): side-by-side — table shrinks, panel appears on the right.
     * Mobile (<md):  when panel is open, hide table entirely so panel gets full width.
     *                When panel is closed, table takes full width normally.
     *
     * overflow-hidden clips everything inside the card boundary (no bleed).
     */
    <div className="flex overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3 h-full">

      {/* Table — hidden on mobile when panel is open */}
      <div className={`min-w-0 flex-1 ${panelOpen ? "hidden md:block" : "block"}`}>
        <ProductsTable
          hook={hook}
          selectedProduct={selectedProduct}
          onSelectProduct={handleSelectProduct}
          noBorder
        />
      </div>

      {/* Detail Panel — full width on mobile, fixed 320px on md+ */}
      {panelOpen && (
        <div className="w-full md:w-80 md:shrink-0">
          <ProductDetailPanel
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onUpdateVisibility={handleUpdateVisibility}
          />
        </div>
      )}
    </div>
  );
}