"use client";
import { useState } from "react";
import Image from "next/image";
import type { AdminProduct, ProductStatus } from "@/types/catalog";
import { parseLastUpdated } from "@/types/catalog";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(value: string | number): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  }).format(parseLastUpdated(value));
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface ProductDetailPanelProps {
  product:            AdminProduct | null;
  onClose:            () => void;
  onUpdateVisibility: (id: string, status: ProductStatus) => Promise<void>;
}

// ── Component ─────────────────────────────────────────────────────────────────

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
    setError(null); // reset error sebelumnya
    try {
      await onUpdateVisibility(product._id, isActive ? "archived" : "active");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Gagal mengubah status produk";
      setError(errorMessage);
      // Optional: log error ke console untuk debugging
      console.error("[ProductDetailPanel] Update visibility failed:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex w-80 shrink-0 flex-col border-l border-gray-200 bg-white overflow-hidden dark:border-gray-800 dark:bg-gray-900 h-full">
      {/* ── Thumbnail + close ── */}
      <div className="relative">
        <div className="relative h-48 w-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="320px"
            className="object-contain object-center"
            priority
          />
        </div>

        {/* Close button — floated top-right over image */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-gray-600 backdrop-blur-sm transition-colors hover:bg-white hover:text-gray-900 dark:bg-gray-900/80 dark:text-gray-300 dark:hover:bg-gray-900"
          aria-label="Tutup panel"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* ── Info rows (scrollable) ── */}
      <div className="flex-1 overflow-y-auto px-5 py-1">
        <InfoRow label="Name"         value={product.name} />
        <InfoRow label="ID"           value={product._id} mono />
        <InfoRow label="Category"     value={product.category} />
        <InfoRow label="Brand"        value={product.brand} />
        <InfoRow
          label="Status"
          value={
            isActive ? (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600 dark:text-green-400">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8.5L6.5 12L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Active
              </span>
            ) : (
              <span className="text-sm text-gray-500 dark:text-gray-400">Archived</span>
            )
          }
        />
        <InfoRow label="Seller"       value={product.seller} />
        <InfoRow label="Stock"        value={String(product.stock)} />
        <InfoRow label="Last Updated" value={formatDate(product.lastUpdated)} />
      </div>

      {/* ── Error message ── */}
      {error && (
        <div className="mx-5 mb-2 rounded-lg bg-red-50 px-4 py-2 dark:bg-red-500/10">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* ── Footer CTAs ── */}
      <div className="flex gap-2 border-t border-gray-200 px-5 py-4 dark:border-gray-800">
        <button
          onClick={() => console.warn("TODO RA-32: sambungkan ke URL produk seller")}
          className="flex flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
        >
          View Product
        </button>

        {/* Edit Visibility */}
        <button
          onClick={handleToggleVisibility}
          disabled={isUpdating}
          className="flex flex-1 items-center justify-center rounded-lg bg-brand-500 px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-500 dark:hover:bg-brand-600"
        >
          {isUpdating ? (
            <span className="flex items-center gap-1.5">
              <svg className="h-3.5 w-3.5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Menyimpan...
            </span>
          ) : (
            isActive ? "Archive" : "Activate"
          )}
        </button>
      </div>
    </div>
  );
}

// ── InfoRow ───────────────────────────────────────────────────────────────────

interface InfoRowProps {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}

function InfoRow({ label, value, mono }: InfoRowProps) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-gray-100 py-3 last:border-0 dark:border-gray-800">
      <span className="min-w-[90px] shrink-0 text-sm text-gray-500 dark:text-gray-400">
        {label}
      </span>
      <span
        className={`text-right text-sm text-gray-800 dark:text-white/90 ${
          mono ? "break-all font-mono text-xs text-gray-500 dark:text-gray-400" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}