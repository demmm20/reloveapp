"use client";

import { useState } from "react";
import Image from "next/image";
import type { AdminProduct, ProductStatus } from "@/types/catalog";
import { InfoRow } from "@/components/user-management/InfoRow";
import { formatDate, formatRupiah, parseLastUpdated } from "@/utils/format";

function formatLastUpdated(value: string | number): string {
  return formatDate(parseLastUpdated(value).toISOString());
}

interface ProductDetailPanelProps {
  product: AdminProduct | null;
  onClose: () => void;
  onUpdateVisibility: (id: string, status: ProductStatus) => Promise<void>;
}

export default function ProductDetailPanel({
  product,
  onClose,
  onUpdateVisibility,
}: ProductDetailPanelProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!product) return null;

  const isActive = product.status === "active";

  const handleToggleVisibility = async () => {
    setIsUpdating(true);
    setError(null);
    try {
      await onUpdateVisibility(product._id, isActive ? "archived" : "active");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status produk");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="relative flex items-center justify-center bg-gray-50 dark:bg-gray-800/40 h-48 overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="320px"
          className="object-contain p-4"
          priority
        />
        <button
          onClick={onClose}
          aria-label="Close panel"
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:hover:bg-gray-700"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path fillRule="evenodd" clipRule="evenodd" d="M6.04289 16.5413C5.65237 16.9318 5.65237 17.565 6.04289 17.9555C6.43342 18.346 7.06658 18.346 7.45711 17.9555L11.9987 13.4139L16.5408 17.956C16.9313 18.3466 17.5645 18.3466 17.955 17.956C18.3455 17.5655 18.3455 16.9323 17.955 16.5418L13.4129 11.9997L17.955 7.4576C18.3455 7.06707 18.3455 6.43391 17.955 6.04338C17.5645 5.65286 16.9313 5.65286 16.5408 6.04338L11.9987 10.5855L7.45711 6.0439C7.06658 5.65338 6.43342 5.65338 6.04289 6.0439C5.65237 6.43442 5.65237 7.06759 6.04289 7.45811L10.5845 11.9997L6.04289 16.5413Z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col items-center gap-1 px-6 pb-3 pt-4 text-center">
        <h4 className="text-base font-semibold text-gray-800 dark:text-white/90 line-clamp-2">{product.name}</h4>
        <span className="text-sm text-gray-500 dark:text-gray-400">{product.brand}</span>
      </div>

      <div className="px-6 pb-2">
        <InfoRow label="ID" value={<span className="font-mono text-xs text-gray-500 dark:text-gray-400">{product._id}</span>} />
        <InfoRow label="Category" value={product.category} />
        <InfoRow label="Seller" value={product.seller} />
        <InfoRow label="Price" value={<span className="font-semibold">{formatRupiah(product.price)}</span>} />
        <InfoRow label="Stock" value={product.stock} />
        <InfoRow
          label="Status"
          value={
            isActive ? (
              <span className="inline-flex items-center rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-medium text-success-700 dark:bg-success-500/10 dark:text-success-400">Active</span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">Archived</span>
            )
          }
        />
        <InfoRow label="Last Updated" value={formatLastUpdated(product.lastUpdated)} />
      </div>

      {error && (
        <div className="mx-6 mb-3 rounded-lg bg-error-50 px-4 py-2 dark:bg-error-500/10">
          <p className="text-sm text-error-600 dark:text-error-400">{error}</p>
        </div>
      )}

      <div className="flex gap-3 px-6 py-5">
        <button
          onClick={() => console.warn("TODO: View Product page")}
          className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
        >
          View Product
        </button>
        <button
          onClick={handleToggleVisibility}
          disabled={isUpdating}
          className={`flex h-10 flex-1 items-center justify-center rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 ${isActive ? "bg-error-50 text-error-600 hover:bg-error-100 dark:bg-error-500/10 dark:text-error-400" : "bg-success-50 text-success-600 hover:bg-success-100 dark:bg-success-500/10 dark:text-success-400"}`}
        >
          {isUpdating ? "Menyimpan..." : isActive ? "Archive" : "Activate"}
        </button>
      </div>
    </div>
  );
}
