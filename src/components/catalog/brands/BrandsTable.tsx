"use client";

import React from "react";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Brand } from "@/types/catalog";
import { formatDate } from "@/utils/format";
import { resolveImage } from "@/utils/safe-image";

interface CategoryBadgesProps {
  categories: Array<{ _id: string; name: string; slug: string }>;
  maxVisible?: number;
}

function CategoryBadges({ categories, maxVisible = 1 }: CategoryBadgesProps) {
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tooltipOpen) return;
    function handler(e: MouseEvent) {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
        setTooltipOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [tooltipOpen]);

  if (!categories || categories.length === 0)
    return <span className="text-xs text-gray-400">—</span>;

  const visible = categories.slice(0, maxVisible);
  const rest = categories.slice(maxVisible);

  return (
    <div className="flex flex-wrap items-center gap-1">
      {visible.map((cat) => (
        <span
          key={cat._id}
          className="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
        >
          {cat.name}
        </span>
      ))}
      {rest.length > 0 && (
        <div ref={tooltipRef} className="relative">
          <button
            type="button"
            onClick={() => setTooltipOpen((o) => !o)}
            aria-expanded={tooltipOpen}
            aria-label={`${rest.length} kategori lainnya`}
            className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            +{rest.length} lainnya
          </button>
          {tooltipOpen && (
            <div className="absolute bottom-full left-0 z-50 mb-2 w-max max-w-[220px] rounded-xl border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-900">
              <p className="mb-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
                Semua Kategori ({categories.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {categories.slice(0, 20).map((cat) => (
                  <span
                    key={cat._id}
                    className="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
                  >
                    {cat.name}
                  </span>
                ))}
                {categories.length > 20 && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                    +{categories.length - 20} lainnya
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function VerificationBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-2.5 py-1 text-xs font-medium text-success-700 dark:bg-success-500/10 dark:text-success-400">
      <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
      <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
      Archived
    </span>
  );
}

function BrandLogo({ src, alt, size = 40 }: { src: string; alt: string; size?: number }) {
  const [imgError, setImgError] = useState(false);
  const resolved = resolveImage(src);

  if (!resolved || imgError) {
    return (
      <div
        style={{ width: size, height: size }}
        className="flex shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-100 text-xs font-bold text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
      >
        {alt.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-white dark:border-gray-800"
    >
      {resolved.optimize ? (
        <Image
          src={resolved.src}
          alt={alt}
          fill
          sizes={`${size}px`}
          className="object-contain p-1"
          onError={() => setImgError(true)}
        />
      ) : (
        // External brand-website host that isn't on the allow-list — render as a
        // plain <img> so we don't proxy/optimize it through next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={resolved.src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-contain p-1"
          onError={() => setImgError(true)}
        />
      )}
    </div>
  );
}

interface BrandsTableProps {
  brands: Brand[];
  total: number;
  totalPages: number;
  pageSize: number;
  isPending: boolean;
  isError: boolean;
  errorMessage: string | null;
  search: string;
  onSearchChange: (value: string) => void;
  page: number;
  onPageChange: (page: number) => void;
  noBorder?: boolean;
  selectedId?: string | null;
  onRowClick?: (brand: Brand) => void;
}

export default function BrandsTable({
  brands,
  total,
  totalPages,
  pageSize,
  isPending,
  isError,
  errorMessage,
  search,
  onSearchChange,
  page,
  onPageChange,
  noBorder = false,
  selectedId,
  onRowClick,
}: BrandsTableProps): React.ReactElement {
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  return (
    <div
      className={
        noBorder
          ? ""
          : "overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]"
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white/90">Brands</h3>
        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-[200px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path fillRule="evenodd" clipRule="evenodd" d="M3.042 9.374C3.042 5.877 5.877 3.042 9.375 3.042c3.498 0 6.333 2.835 6.333 6.332 0 3.497-2.835 6.332-6.333 6.332-3.498 0-6.333-2.835-6.333-6.332zm6.333-7.832C5.049 1.542 1.542 5.048 1.542 9.374c0 4.325 3.507 7.832 7.833 7.832 1.892 0 3.628-.671 4.982-1.788l2.82 2.82a.75.75 0 001.06-1.06l-2.817-2.818A7.795 7.795 0 0017.208 9.374c0-4.326-3.507-7.832-7.833-7.832z" fill="currentColor" />
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search brand..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
            />
          </div>
          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Export (coming soon)"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-400 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-600"
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
              <path d="M10 3v10m0 0l-3-3m3 3l3-3M4 17h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Export
          </button>
        </div>
      </div>

      {/* Table — overflow-x-auto supaya bisa scroll horizontal saat kolom tidak muat */}
      <div className="overflow-x-auto">
        {/* min-w-[540px] — batas minimum sebelum tabel scroll horizontal,
            lebih kecil dari sebelumnya (640px) supaya tabel bisa menyusut lebih jauh
            saat detail panel muncul tanpa langsung trigger horizontal scroll */}
        <table className="w-full min-w-[540px] text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-transparent">
              {/* Kolom Logo — fixed kecil */}
              <th className="w-12 px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Logo
              </th>
              {/* Brand Name — mengisi sisa ruang */}
              <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Brand Name
              </th>
              {/* Total Products — compact */}
              <th className="w-24 px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Total Products
              </th>
              {/* Category — bisa menyusut */}
              <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Category
              </th>
              {/* Verification — compact */}
              <th className="w-28 px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Verification
              </th>
              {/* Created — compact, hidden saat sangat sempit */}
              <th className="hidden w-28 px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 lg:table-cell">
                Created
              </th>
              <th className="w-10" />
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
            {isPending && (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center text-sm text-gray-500">
                  Memuat brands...
                </td>
              </tr>
            )}
            {!isPending && isError && (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center text-sm text-error-500">
                  {errorMessage}
                </td>
              </tr>
            )}
            {!isPending && !isError && brands.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center text-sm text-gray-500">
                  Tidak ada brand ditemukan.
                </td>
              </tr>
            )}

            {!isPending && !isError && brands.map((brand) => {
              const isSelected = selectedId === brand._id;
              return (
                <React.Fragment key={brand._id}>
                  <tr
                    onClick={() => onRowClick?.(brand)}
                    className={`group cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-brand-50/50 dark:bg-brand-500/5"
                        : "hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                    }`}
                  >
                    <td className="px-3 py-4">
                      <BrandLogo src={brand.logoUrl} alt={brand.name} size={36} />
                    </td>
                    <td className="px-3 py-4">
                      <span className="text-sm font-semibold text-gray-900 group-hover:text-brand-600 dark:text-white/90">
                        {brand.name}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {brand.totalProducts ?? 0}
                    </td>
                    <td className="px-3 py-4">
                      <CategoryBadges categories={brand.categories} maxVisible={1} />
                    </td>
                    <td className="px-3 py-4">
                      <VerificationBadge isActive={brand.isActive} />
                    </td>
                    <td className="hidden px-3 py-4 text-sm text-gray-500 dark:text-gray-400 lg:table-cell">
                      {formatDate(brand.createdAt)}
                    </td>
                    <td className="px-3 py-4 text-right">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-all ${
                          isSelected
                            ? "bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400"
                            : "text-gray-400 group-hover:bg-gray-100 group-hover:text-gray-600 dark:group-hover:bg-gray-800"
                        }`}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          fill="none"
                          className={`transition-transform duration-200 ${isSelected ? "rotate-180" : ""}`}
                        >
                          <path d="M3.833 5.917L8 10.083l4.167-4.166" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > 0 && (
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-6 py-4 sm:flex-row dark:border-gray-800">
          <span className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-900 dark:text-white">{startItem}</span> to{" "}
            <span className="font-semibold text-gray-900 dark:text-white">{endItem}</span> of{" "}
            <span className="font-semibold text-gray-900 dark:text-white">{total}</span> brands
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" />
              </svg>
            </button>
            {(() => {
              const pages: (number | "…")[] = [];
              if (totalPages <= 7) {
                for (let i = 1; i <= totalPages; i++) pages.push(i);
              } else {
                const cur = page;
                pages.push(1);
                if (cur > 3) pages.push("…");
                for (let i = Math.max(2, cur - 1); i <= Math.min(totalPages - 1, cur + 1); i++) pages.push(i);
                if (cur < totalPages - 2) pages.push("…");
                pages.push(totalPages);
              }
              return pages.map((p, i) =>
                p === "…" ? (
                  <span key={`e-${i}`} className="flex h-8 w-8 items-center justify-center text-sm text-gray-400">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => onPageChange(p as number)}
                    className={`flex h-8 w-8 items-center justify-center rounded text-sm font-medium transition-colors ${
                      page === p
                        ? "bg-brand-500 text-white"
                        : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                    }`}
                  >
                    {p}
                  </button>
                )
              );
            })()}
            <button
              type="button"
              aria-label="Next page"
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages || totalPages === 0}
              className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}