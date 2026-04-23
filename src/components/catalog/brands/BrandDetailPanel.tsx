"use client";

import { useState } from "react";
import Image from "next/image";
import type { Brand } from "@/types/catalog";
import { InfoRow } from "@/components/user-management/InfoRow";
import { formatDateId } from "@/utils/format";
import AddBrandForm from "./AddBrandForm";
import { useFlatCategories } from "@/hooks/useCategories";

interface BrandDetailPanelProps {
  brand: Brand;
  onToggleActive: (id: string, currentIsActive: boolean) => Promise<void>;
  onClose: () => void;
  onRefresh: () => void;
}

export default function BrandDetailPanel({
  brand,
  onToggleActive,
  onClose,
  onRefresh,
}: BrandDetailPanelProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const { data: categories = [], isLoading: isLoadingCategories } =
    useFlatCategories();

  const handleToggle = async () => {
    setIsUpdating(true);
    setError(null);
    try {
      await onToggleActive(brand._id, brand.isActive);
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal mengubah status brand",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  // Mode edit: tampilkan form
  if (isEditing) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] overflow-hidden">
        <div className="border-b border-gray-100 px-6 py-4 dark:border-gray-800">
          <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
            Edit Brand
          </h4>
        </div>
        <div className="p-6">
          <AddBrandForm
            initialData={{
              _id: brand._id,
              name: brand.name,
              slug: brand.slug,
              website: brand.website,
              categoryIds: (brand.categories ?? []).map((c) => c._id),
              logoUrl: brand.logoUrl,
            }}
            isEditing
            categories={categories}
            isLoadingCategories={isLoadingCategories}
            onSuccess={() => {
              setIsEditing(false);
              onClose();
              onRefresh();
            }}
            onCancel={() => setIsEditing(false)}
          />
        </div>
      </div>
    );
  }

  return (
    // Struktur identik BuyerDetailPanel & SellerDetailPanel & ProductDetailPanel
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">

      {/* Logo / hero area + close button — pola ProductDetailPanel (h-auto, centered) */}
      <div className="relative flex flex-col items-center gap-2 bg-gray-50 px-6 pb-5 pt-8 dark:bg-gray-800/40">
        {/* Close button — absolute top-right, pola BuyerDetailPanel */}
        <button
          onClick={onClose}
          aria-label="Close panel"
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:hover:bg-gray-700"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M6.04289 16.5413C5.65237 16.9318 5.65237 17.565 6.04289 17.9555C6.43342 18.346 7.06658 18.346 7.45711 17.9555L11.9987 13.4139L16.5408 17.956C16.9313 18.3466 17.5645 18.3466 17.955 17.956C18.3455 17.5655 18.3455 16.9323 17.955 16.5418L13.4129 11.9997L17.955 7.4576C18.3455 7.06707 18.3455 6.43391 17.955 6.04338C17.5645 5.65286 16.9313 5.65286 16.5408 6.04338L11.9987 10.5855L7.45711 6.0439C7.06658 5.65338 6.43342 5.65338 6.04289 6.0439C5.65237 6.43442 5.65237 7.06759 6.04289 7.45811L10.5845 11.9997L6.04289 16.5413Z"
              fill="currentColor"
            />
          </svg>
        </button>

        {/* Logo atau initials — pola BuyerDetailPanel avatar */}
        {brand.logoUrl ? (
          <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700">
            <Image
              src={brand.logoUrl}
              alt={brand.name}
              fill
              sizes="80px"
              className="object-contain p-2"
            />
          </div>
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-brand-100 text-2xl font-bold text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
            {brand.name.slice(0, 2).toUpperCase()}
          </div>
        )}

        {/* Brand name + slug */}
        <div className="flex flex-col items-center gap-0.5 text-center">
          <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
            {brand.name}
          </h4>
          <span className="font-mono text-xs text-gray-400 dark:text-gray-500">
            {brand.slug}
          </span>
        </div>
      </div>

      {/* Info rows — reuse InfoRow shared component */}
      <div className="px-6 pb-2 pt-1">
        <InfoRow
          label="Category"
          value={
            brand.categories?.length > 0 ? (
              <div className="flex flex-col items-end gap-0.5">
                {brand.categories.slice(0, 3).map((cat) => (
                  <span
                    key={cat._id}
                    className="text-sm font-medium text-gray-800 dark:text-white/90"
                  >
                    {cat.name}
                  </span>
                ))}
                {brand.categories.length > 3 && (
                  <span className="text-xs text-gray-400">
                    +{brand.categories.length - 3} lainnya
                  </span>
                )}
              </div>
            ) : (
              "—"
            )
          }
        />
        <InfoRow
          label="Total Products"
          value={
            <span className="font-semibold text-gray-800 dark:text-white/90">
              {brand.totalProducts ?? 0}
            </span>
          }
        />
        <InfoRow
          label="Website"
          value={
            brand.website ? (
              <a
                href={brand.website}
                target="_blank"
                rel="noopener noreferrer"
                className="max-w-[160px] truncate text-brand-500 hover:underline dark:text-brand-400"
                title={brand.website}
              >
                {brand.website.replace(/^https?:\/\//, "")}
              </a>
            ) : (
              "—"
            )
          }
        />
        <InfoRow
          label="Status"
          value={
            brand.isActive ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-medium text-success-700 dark:bg-success-500/10 dark:text-success-400">
                <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
                Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                Archived
              </span>
            )
          }
        />
        <InfoRow
          label="Created"
          value={brand.createdAt ? formatDateId(brand.createdAt) : "—"}
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-6 mb-3 rounded-lg bg-error-50 px-4 py-2 dark:bg-error-500/10">
          <p className="text-sm text-error-600 dark:text-error-400">{error}</p>
        </div>
      )}

      {/* Footer CTAs — 3 tombol sesuai Figma: View Products | Edit Brand | Disable/Enable */}
      {/* Row 1: View + Edit (secondary actions) */}
      <div className="flex gap-3 px-6 pb-3 pt-4">
        <button
          onClick={() => {
            /* TODO: navigate to filtered products by brand */
            console.info(`View products for brand: ${brand._id}`);
          }}
          className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
        >
          View Products
        </button>
        <button
          onClick={() => setIsEditing(true)}
          className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
        >
          Edit Brand
        </button>
      </div>

      {/* Row 2: Disable / Enable (destructive/positive action) — full width */}
      <div className="px-6 pb-5">
        <button
          onClick={handleToggle}
          disabled={isUpdating}
          className={`flex h-10 w-full items-center justify-center rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            brand.isActive
              ? "bg-error-50 text-error-600 hover:bg-error-100 dark:bg-error-500/10 dark:text-error-400 dark:hover:bg-error-500/20"
              : "bg-success-50 text-success-600 hover:bg-success-100 dark:bg-success-500/10 dark:text-success-400 dark:hover:bg-success-500/20"
          }`}
        >
          {isUpdating ? (
            <span className="flex items-center gap-2">
              <svg
                className="h-3.5 w-3.5 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
              Menyimpan...
            </span>
          ) : brand.isActive ? (
            "Disable Brand"
          ) : (
            "Enable Brand"
          )}
        </button>
      </div>
    </div>
  );
}