"use client";

import { useEffect, useRef, useState } from "react";
import { useBrands, useDeleteBrand, useRestoreBrand } from "@/hooks/useBrands";
import type { Brand } from "@/types/catalog";
import BrandsTable from "@/components/catalog/brands/BrandsTable";
import AddBrandForm from "@/components/catalog/brands/AddBrandForm";
import BrandDetailPanel from "@/components/catalog/brands/BrandDetailPanel";
import { useFlatCategories } from "@/hooks/useCategories";

export default function BrandsContent() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [showAddMobile, setShowAddMobile] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  const limit = 10;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Scroll ke tabel hanya jika sudah keluar viewport — tidak memotong tampilan
  useEffect(() => {
    if (selectedBrand && tableWrapRef.current) {
      const rect = tableWrapRef.current.getBoundingClientRect();
      if (rect.top < 0 || rect.top > window.innerHeight * 0.3) {
        tableWrapRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [selectedBrand?._id]);

  const { data, isPending, isError, error } = useBrands({
    page,
    limit,
    q: debouncedSearch || undefined,
  });

  const deleteBrand = useDeleteBrand();
  const restoreBrand = useRestoreBrand();
  const { data: categories = [], isLoading: isLoadingCategories } =
    useFlatCategories();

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

  return (
    // Mobile: flex-col (stack vertikal)
    // xl: flex-row — tabel menyusut (min-w-0 flex-1), panel + form fixed width
    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:gap-4">

      {/* ── Kolom 1: Tabel ──
          flex-1 + min-w-0: mengisi sisa ruang dan bisa menyusut
          overflow-hidden: lokalisir overflow-x-auto milik tabel internal
          Saat panel muncul, kolom ini otomatis mengecil karena flex-1 berbagi ruang
          dengan 2 kolom kanan yang shrink-0 */}
      <div
        ref={tableWrapRef}
        className="min-w-0 flex-1 overflow-hidden"
      >
        <BrandsTable
          brands={brands}
          total={total}
          totalPages={totalPages}
          isPending={isPending}
          isError={isError}
          errorMessage={error?.message ?? null}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          page={page}
          onPageChange={setPage}
          selectedId={selectedBrand?._id ?? null}
          onRowClick={(brand) =>
            setSelectedBrand((prev) =>
              prev?._id === brand._id ? null : brand,
            )
          }
        />
      </div>

      {/* ── Kolom 2: Detail Panel ──
          Mobile: w-full (stack vertikal, full width)
          xl: fixed 260px, shrink-0 — tidak ikut mengecil
          Animasi masuk dari kanan dengan transition */}
      {selectedBrand && (
        <div className="w-full xl:w-[260px] xl:shrink-0">
          <BrandDetailPanel
            brand={selectedBrand}
            onToggleActive={handleToggleActive}
            onClose={() => setSelectedBrand(null)}
            onRefresh={() => { /* React Query auto-refetch */ }}
          />
        </div>
      )}

      {/* ── Kolom 3: Add Brand Form ──
          Mobile: hidden (pakai FAB + bottom sheet)
          xl: fixed 260px, shrink-0 */}
      <div className="hidden xl:block xl:w-[260px] xl:shrink-0">
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
              Add New Brand
            </h3>
          </div>
          <div className="p-5">
            <AddBrandForm
              onSuccess={() => { /* React Query auto-refetch */ }}
              categories={categories}
              isLoadingCategories={isLoadingCategories}
            />
          </div>
        </div>
      </div>

      {/* ── Mobile: Bottom Sheet ── */}
      {showAddMobile && (
        <div className="fixed inset-0 z-50 flex items-end xl:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowAddMobile(false)}
          />
          <div className="relative z-10 w-full rounded-t-2xl border-t border-gray-200 bg-white px-5 pb-8 pt-4 dark:border-gray-700 dark:bg-gray-900">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
                Add New Brand
              </h3>
              <button
                onClick={() => setShowAddMobile(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path fillRule="evenodd" clipRule="evenodd" d="M6.04289 16.5413C5.65237 16.9318 5.65237 17.565 6.04289 17.9555C6.43342 18.346 7.06658 18.346 7.45711 17.9555L11.9987 13.4139L16.5408 17.956C16.9313 18.3466 17.5645 18.3466 17.955 17.956C18.3455 17.5655 18.3455 16.9323 17.955 16.5418L13.4129 11.9997L17.955 7.4576C18.3455 7.06707 18.3455 6.43391 17.955 6.04338C17.5645 5.65286 16.9313 5.65286 16.5408 6.04338L11.9987 10.5855L7.45711 6.0439C7.06658 5.65338 6.43342 5.65338 6.04289 6.0439C5.65237 6.43442 5.65237 7.06759 6.04289 7.45811L10.5845 11.9997L6.04289 16.5413Z" fill="currentColor" />
                </svg>
              </button>
            </div>
            <AddBrandForm
              onSuccess={() => { setShowAddMobile(false); }}
              categories={categories}
              isLoadingCategories={isLoadingCategories}
            />
          </div>
        </div>
      )}

      {/* ── Mobile: FAB ── */}
      <div className="fixed bottom-4 right-4 z-40 xl:hidden">
        <button
          onClick={() => setShowAddMobile(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 active:scale-95 transition-transform"
          aria-label="Tambah brand baru"
        >
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
            <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}