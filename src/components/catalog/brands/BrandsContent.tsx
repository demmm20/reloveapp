"use client";
import { useState, useEffect } from "react";
import { useBrands, useDeleteBrand, useRestoreBrand } from "@/hooks/useBrands";
import { Brand } from "@/types/catalog";
import BrandsTable from "@/components/catalog/brands/BrandsTable";
import AddBrandForm from "@/components/catalog/brands/AddBrandForm";
import BrandDetailPanel from "@/components/catalog/brands/BrandDetailPanel";
import { useFlatCategories } from "@/hooks/useCategories";

export default function BrandsContent() {
  // UI State
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [showForm, setShowForm] = useState(false);

  const limit = 10;

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Data fetching
  const { data, isPending, isError, error } = useBrands({
    page,
    limit,
    q: debouncedSearch || undefined,
  });

  const deleteBrand = useDeleteBrand();
  const restoreBrand = useRestoreBrand();

  const { data: categories = [], isLoading: isLoadingCategories } = useFlatCategories();

  const brands = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 0;

  const handleToggleActive = async (id: string, currentIsActive: boolean) => {
    if (currentIsActive) {
      await deleteBrand.mutateAsync(id);
    } else {
      await restoreBrand.mutateAsync(id);
    }
    setSelectedBrand(null);
  };

  const handleRefresh = () => {
    // React Query will auto-refetch on invalidation
  };

  return (
    <>
      {/* Desktop: 3 kolom */}
      <div className="flex items-start gap-6">
        {/* Kolom 1: Tabel */}
        <div className="min-w-0 flex-1">
          <BrandsTable
            brands={brands}
            total={total}
            totalPages={totalPages}
            isPending={isPending}
            isError={isError}
            errorMessage={error?.message ?? null}
            search={search}
            onSearchChange={setSearch}
            page={page}
            onPageChange={setPage}
            selectedId={selectedBrand?._id ?? null}
            onRowClick={(brand) =>
              setSelectedBrand((prev) => (prev?._id === brand._id ? null : brand))
            }
          />
        </div>

        {/* Kolom 2: Detail Panel */}
        {selectedBrand && (
          <div className="hidden xl:block xl:w-64 xl:shrink-0">
            <div className="sticky top-6">
              <div className="mb-2 flex justify-end">
                <button
                  onClick={() => setSelectedBrand(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
                  aria-label="Tutup detail"
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <BrandDetailPanel
                brand={selectedBrand}
                onToggleActive={handleToggleActive}
                onClose={() => setSelectedBrand(null)}
                onRefresh={handleRefresh}
              />
            </div>
          </div>
        )}

        {/* Kolom 3: Add Brand Form */}
        <div className="hidden xl:block xl:w-72 xl:flex-shrink-0">
          <div className="sticky top-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
            <AddBrandForm
              onSuccess={handleRefresh}
              categories={categories}
              isLoadingCategories={isLoadingCategories}
            />
          </div>
        </div>
      </div>

      {/* Mobile: Add Brand button */}
      <div className="fixed bottom-4 right-4 z-40 xl:hidden">
        <button
          onClick={() => setShowForm(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg hover:bg-brand-600"
        >
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
            <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Mobile: Bottom Sheet Detail Panel */}
      {selectedBrand && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedBrand(null)} />
          <div className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-white p-6 dark:bg-gray-900">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">Detail Brand</h3>
              <button
                onClick={() => setSelectedBrand(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <BrandDetailPanel
              brand={selectedBrand}
              onToggleActive={handleToggleActive}
              onClose={() => setSelectedBrand(null)}
              onRefresh={handleRefresh}
            />
          </div>
        </div>
      )}

      {/* Mobile: Bottom Sheet Add Brand Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowForm(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-white p-6 dark:bg-gray-900">
            <AddBrandForm
              onSuccess={() => {
                handleRefresh();
                setShowForm(false);
              }}
              onCancel={() => setShowForm(false)}
              categories={categories}
              isLoadingCategories={isLoadingCategories}
            />
          </div>
        </div>
      )}
    </>
  );
}