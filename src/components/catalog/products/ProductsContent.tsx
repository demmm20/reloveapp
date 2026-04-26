"use client";

import { useEffect, useRef, useState } from "react";
import { useProducts, useUpdateVisibility } from "@/hooks/useProducts";
import type {
  AdminProduct,
  ProductFilters,
  ProductStatus,
  ProductUIFilters,
} from "@/types/catalog";
import { presetToRange } from "@/utils/date-preset";
import ProductsTable from "@/components/catalog/products/ProductsTable";
import ProductDetailPanel from "@/components/catalog/products/ProductsDetailPanel";

const DEFAULT_UI_FILTERS: ProductUIFilters = {
  search: "",
  status: "all",
  // Default: show every product. Admins land here expecting the full catalog,
  // not the last week. Users can narrow with the date picker.
  datePreset: "all",
  dateFrom: "",
  dateTo: "",
  page: 1,
  limit: 20,
};

export default function ProductsContent() {
  const [uiFilters, setUiFilters] = useState<ProductUIFilters>(DEFAULT_UI_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const updateVisibility = useUpdateVisibility();

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(uiFilters.search), 300);
    return () => clearTimeout(timer);
  }, [uiFilters.search]);

  // Scroll panel into view saat product dipilih (konsisten dengan BuyerPageClient)
  useEffect(() => {
    if (selectedProduct && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedProduct]);

  const range = presetToRange(uiFilters.datePreset);
  const apiFilters: ProductFilters = {
    search: debouncedSearch,
    status: uiFilters.status,
    datePreset: uiFilters.datePreset,
    page: uiFilters.page,
    limit: uiFilters.limit,
    dateFrom: uiFilters.datePreset === "custom" ? uiFilters.dateFrom : range.from,
    dateTo: uiFilters.datePreset === "custom" ? uiFilters.dateTo : range.to,
  };

  const { data, isPending, isError, error } = useProducts(apiFilters);
  const products = data?.items ?? [];
  const total = data?.total ?? 0;

  const handleSelectProduct = (product: AdminProduct) => {
    setSelectedProduct((prev) => (prev?._id === product._id ? null : product));
  };

  const handleUpdateVisibility = async (id: string, status: ProductStatus) => {
    await updateVisibility.mutateAsync({ id, status });
    setSelectedProduct((prev) => (prev?._id === id ? { ...prev, status } : prev));
  };

  return (
    // Konsisten dengan BuyerPageClient & SellerPageClient:
    // flex-col di mobile, flex-row xl ke atas, items-start agar panel tidak stretch
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start">

      {/* Kolom utama: table mengisi sisa ruang */}
      <div className="min-w-0 flex-1">
        <ProductsTable
          products={products}
          total={total}
          isPending={isPending}
          isError={isError}
          errorMessage={error?.message ?? null}
          uiFilters={uiFilters}
          onSearchChange={(search) =>
            setUiFilters((f) => ({ ...f, search, page: 1 }))
          }
          onStatusChange={(status) =>
            setUiFilters((f) => ({ ...f, status, page: 1 }))
          }
          onDatePresetChange={(preset, from, to) =>
            setUiFilters((f) => ({
              ...f,
              datePreset: preset,
              dateFrom: from ?? "",
              dateTo: to ?? "",
              page: 1,
            }))
          }
          onPageChange={(page) => setUiFilters((f) => ({ ...f, page }))}
          selectedProduct={selectedProduct}
          onSelectProduct={handleSelectProduct}
        />
      </div>

      {/* Detail panel — konsisten: w-full mobile, w-[320px] xl, shrink-0 */}
      {selectedProduct && (
        <div ref={panelRef} className="w-full xl:w-[320px] xl:shrink-0">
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