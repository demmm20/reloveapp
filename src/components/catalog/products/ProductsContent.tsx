"use client";
import { useState, useEffect } from "react";
import { useProducts, useUpdateVisibility } from "@/hooks/useProducts";
import type { AdminProduct, ProductStatus, ProductFilters, ProductUIFilters } from "@/types/product";
import { presetToRange } from "@/utils";
import ProductsTable from "@/components/catalog/products/ProductsTable";
import ProductDetailPanel from "@/components/catalog/products/ProductsDetailPanel";

const DEFAULT_UI_FILTERS: ProductUIFilters = {
  search: "",
  status: "all",
  datePreset: "7d",
  dateFrom: "",
  dateTo: "",
  page: 1,
  limit: 7,
};

export default function ProductsContent() {
  const [uiFilters, setUiFilters] = useState<ProductUIFilters>(DEFAULT_UI_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null);

  const updateVisibility = useUpdateVisibility();

  // Debounce search 300ms
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(uiFilters.search), 300);
    return () => clearTimeout(timer);
  }, [uiFilters.search]);

  // Derive API filters dari UI filters
  const range = presetToRange(uiFilters.datePreset);
  const apiFilters: ProductFilters = {
    page: uiFilters.page,
    limit: uiFilters.limit,
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(uiFilters.status !== "all" && { status: uiFilters.status }),
    ...(uiFilters.datePreset !== "custom" && range.from && { dateFrom: range.from }),
    ...(uiFilters.datePreset !== "custom" && range.to && { dateTo: range.to }),
    ...(uiFilters.datePreset === "custom" && uiFilters.dateFrom && { dateFrom: uiFilters.dateFrom }),
    ...(uiFilters.datePreset === "custom" && uiFilters.dateTo && { dateTo: uiFilters.dateTo }),
  };

  const { data, isPending, isError, error } = useProducts(apiFilters);
  const products = data?.data ?? [];
  const total = data?.total ?? 0;

  const handleSelectProduct = (product: AdminProduct) => {
    setSelectedProduct((prev) => (prev?._id === product._id ? null : product));
  };

  const handleUpdateVisibility = async (id: string, status: ProductStatus) => {
    await updateVisibility.mutateAsync({ id, status });
    setSelectedProduct((prev) => (prev?._id === id ? { ...prev, status } : prev));
  };

  const panelOpen = selectedProduct !== null;

  return (
    <div className="flex overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] h-full">
      <div className={`min-w-0 flex-1 ${panelOpen ? "hidden md:block" : "block"}`}>
        <ProductsTable
          products={products}
          total={total}
          isPending={isPending}
          isError={isError}
          errorMessage={error?.message ?? null}
          uiFilters={uiFilters}
          onSearchChange={(search) => setUiFilters((f) => ({ ...f, search, page: 1 }))}
          onStatusChange={(status) => setUiFilters((f) => ({ ...f, status, page: 1 }))}
          onDatePresetChange={(preset, from, to) =>
            setUiFilters((f) => ({ ...f, datePreset: preset, dateFrom: from ?? "", dateTo: to ?? "", page: 1 }))
          }
          onPageChange={(page) => setUiFilters((f) => ({ ...f, page }))}
          selectedProduct={selectedProduct}
          onSelectProduct={handleSelectProduct}
          noBorder
        />
      </div>

      {panelOpen && (
        <div className="w-full md:w-80 md:flex-shrink-0">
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