"use client";
import { useState } from "react";
import { Brand, UseBrandsReturn } from "@/types/Brand";

const CATEGORY_MAP: Record<string, string> = {
  "68c2470a64d533cd1e295553": "Fashion Pria",
  "68c2434b64d533cd1e2954c4": "Fashion Wanita",
  "68c1002335d2d30a787fc683": "Atasan",
  "68c23ce7ef3367561b94631f": "Bawahan",
  "68c2403f64d533cd1e295373": "Sepatu",
  "68c2434d64d533cd1e2954c8": "Aksesoris",
  "68c2417d64d533cd1e2953d1": "Tas",
  "6916953b57d73e1a7833e7f5": "Dress",
};

function resolveCategoryName(id: string): string {
  return CATEGORY_MAP[id] ?? `cat-${id.slice(-6)}`;
}

interface BrandDetailPanelProps {
  brand:   Brand;
  hook:    UseBrandsReturn;
  onClose: () => void;
}

export default function BrandDetailPanel({ brand, hook, onClose }: BrandDetailPanelProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const visibleCategories = showAllCategories
    ? brand.supportedCategoryIds
    : brand.supportedCategoryIds.slice(0, 2);

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      await hook.toggleActive(brand._id, brand.isActive);
      onClose();
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] overflow-hidden">
      {/* Logo header */}
      <div className="flex items-center justify-center bg-gray-100 p-6">
        {brand.logoUrl ? (
          <img
            src={brand.logoUrl}
            alt={brand.name}
            className="h-20 w-20 object-contain"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-gray-700 text-2xl font-bold text-white">
            {brand.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      {/* Close button di pojok kanan atas */}
      <div className="relative">
        <button
          onClick={onClose}
          className="absolute -top-[88px] right-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3">
        {/* Name */}
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs text-gray-400 dark:text-gray-500 w-16 flex-shrink-0">Name</span>
          <span className="text-xs font-semibold text-gray-800 dark:text-white/80 text-right">{brand.name}</span>
        </div>

        {/* Slug */}
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs text-gray-400 dark:text-gray-500 w-16 flex-shrink-0">Slug</span>
          <span className="text-xs font-mono text-gray-800 dark:text-white/80 text-right">{brand.slug}</span>
        </div>

        {/* Category */}
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs text-gray-400 dark:text-gray-500 w-16 flex-shrink-0">Category</span>
          <div className="flex flex-col items-end gap-1">
            {visibleCategories.map((id) => (
              <span key={id} className="text-xs text-gray-800 dark:text-white/80">
                {resolveCategoryName(id)}
              </span>
            ))}
            {brand.supportedCategoryIds.length > 2 && (
              <button
                onClick={() => setShowAllCategories((v) => !v)}
                className="text-xs text-brand-500 hover:underline"
              >
                {showAllCategories
                  ? "Sembunyikan"
                  : `See More (${brand.supportedCategoryIds.length - 2} lainnya)`}
              </button>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-gray-400 dark:text-gray-500 w-16 flex-shrink-0">Status</span>
          <span className={`flex items-center gap-1 text-xs font-medium ${brand.isActive ? "text-green-600" : "text-gray-400"}`}>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M3 8l3.5 3.5L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {brand.isActive ? "Active" : "Archived"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2 border-t border-gray-100 p-4 dark:border-gray-800">
        <button
          onClick={() => console.warn("TODO RA-38: View Product")}
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
        >
          View Product
        </button>
        <button
          onClick={() => console.warn("TODO RA-38: Edit Brand")}
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Edit Brand
        </button>
        <button
          onClick={handleToggle}
          disabled={isUpdating}
          className={`w-full rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${
            brand.isActive
              ? "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400"
              : "bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-500/10 dark:text-green-400"
          }`}
        >
          {isUpdating ? "Menyimpan..." : brand.isActive ? "Disable Brand" : "Enable Brand"}
        </button>
      </div>
    </div>
  );
}