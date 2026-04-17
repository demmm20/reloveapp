"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Brand, UseBrandsReturn, CategoryOption } from "@/types/Brand";
import AddBrandForm from "./AddBrandForm";
import { apiCall } from "@/lib/axios";

interface BrandDetailPanelProps {
  brand:   Brand;
  hook:    UseBrandsReturn;
  onClose: () => void;
}

export default function BrandDetailPanel({ brand, hook, onClose }: BrandDetailPanelProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingCategories(true);
    apiCall.get("/categories/admin")
      .then((res) => {
        if (!cancelled) {
          const flatten = (nodes: any[]): CategoryOption[] =>
            nodes.flatMap((n) => [
              { _id: n._id, name: n.name, path: n.path },
              ...flatten(n.children ?? []),
            ]);
          setCategories(flatten(res.data.data ?? []));
        }
      })
      .finally(() => { if (!cancelled) setIsLoadingCategories(false); });
    return () => { cancelled = true; };
  }, []);

  const MAX_VISIBLE = 20;
  const visibleCategories = showAllCategories
    ? brand.categories.slice(0, MAX_VISIBLE)
    : brand.categories.slice(0, 2);

  const handleToggle = async () => {
    setIsUpdating(true);
    setError(null);
    try {
      await hook.toggleActive(brand._id, brand.isActive);
      onClose();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Gagal mengubah status brand";
      setError(errorMessage);
      console.error("[BrandDetailPanel] Toggle failed:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  // Render form edit jika isEditing true
  if (isEditing) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] overflow-hidden p-4">
        <AddBrandForm
          initialData={{
            _id: brand._id,
            name: brand.name,
            slug: brand.slug,
            website: brand.website,
            categoryIds: brand.categories.map(c => c._id),
            logoUrl: brand.logoUrl,
          }}
          isEditing
          categories={categories}
          isLoadingCategories={isLoadingCategories}
          onSuccess={() => {
            setIsEditing(false);
            onClose();
            hook.refresh();
          }}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] overflow-hidden">
      {/* Logo header */}
      <div className="flex items-center justify-center bg-gray-100 p-6">
        {brand.logoUrl ? (
          <Image
            src={brand.logoUrl}
            alt={brand.name}
            width={80}
            height={80}
            className="object-contain"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-gray-700 text-2xl font-bold text-white">
            {brand.name.slice(0, 2).toUpperCase()}
          </div>
        )}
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
            {visibleCategories.map((cat) => (
              <span key={cat._id} className="text-xs text-gray-800 dark:text-white/80">
                {cat.name}
              </span>
            ))}
            {brand.categories.length > 2 && (
              <button onClick={() => setShowAllCategories((v) => !v)} className="text-xs text-brand-500 hover:underline">
                {showAllCategories
                  ? "Sembunyikan"
                  : `See More (${brand.categories.length - 2} lainnya)`}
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

      {/* Error message */}
      {error && (
        <div className="mx-4 mb-2 rounded-lg bg-red-50 px-4 py-2 dark:bg-red-500/10">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-2 border-t border-gray-100 p-4 dark:border-gray-800">
        <button
          onClick={() => console.warn("TODO RA-38: View Product")}
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
        >
          View Product
        </button>
        <button
          onClick={() => setIsEditing(true)}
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