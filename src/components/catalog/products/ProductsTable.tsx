"use client";
import { useState, useRef, useEffect } from "react";
import SafeImage from "@/components/catalog/shared/SafeImage";
import type { AdminProduct, ProductStatus, DateRangePreset, ProductUIFilters } from "@/types/catalog";
import { formatRupiah } from "@/utils/format";
import { PRESET_LABELS } from "@/utils/date-preset";

// ============================================================
// HELPERS
// ============================================================

function StatusBadge({ status }: { status: ProductStatus }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-700 dark:bg-success-500/10 dark:text-success-400">
        <span className="h-1.5 w-1.5 rounded-full bg-success-500"></span>
        Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
      <span className="h-1.5 w-1.5 rounded-full bg-gray-400"></span>
      Archived
    </span>
  );
}

interface DateRangePickerProps {
  value: DateRangePreset;
  dateFrom: string;
  dateTo: string;
  onChange: (preset: DateRangePreset, from?: string, to?: string) => void;
}

function DateRangePicker({ value, dateFrom, dateTo, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const presets: DateRangePreset[] = ["all", "7d", "30d", "90d", "custom"];

  return (
    <div ref={ref} className="relative w-full sm:w-auto">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 sm:w-auto sm:justify-start"
      >
        {PRESET_LABELS[value]}
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className={`transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M3.833 5.917L8 10.083l4.167-4.166" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900 sm:left-auto sm:right-0">
          <div className="p-1.5">
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  if (preset !== "custom") {
                    onChange(preset);
                    setOpen(false);
                  } else {
                    onChange("custom", dateFrom, dateTo);
                  }
                }}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
                  value === preset
                    ? "bg-brand-50 font-medium text-brand-600 dark:bg-brand-500/10 dark:text-brand-400"
                    : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
                }`}
              >
                {PRESET_LABELS[preset]}
                {value === preset && (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8.5L6.5 12L13 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>

          {value === "custom" && (
            <div className="border-t border-gray-100 p-3 dark:border-gray-800">
              <p className="mb-2 text-xs font-medium text-gray-500">Rentang Tanggal</p>
              <div className="flex flex-col gap-2">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    onChange("custom", e.target.value, dateTo);
                  }}
                  className="h-9 w-full rounded-md border border-gray-200 px-3 text-sm focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    onChange("custom", dateFrom, e.target.value);
                  }}
                  className="h-9 w-full rounded-md border border-gray-200 px-3 text-sm focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// PROPS INTERFACE
// ============================================================

interface ProductsTableProps {
  products: AdminProduct[];
  total: number;
  isPending: boolean;
  isError: boolean;
  errorMessage: string | null;
  uiFilters: ProductUIFilters;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ProductStatus | "all") => void;
  onDatePresetChange: (preset: DateRangePreset, from?: string, to?: string) => void;
  onPageChange: (page: number) => void;
  selectedProduct: AdminProduct | null;
  onSelectProduct: (product: AdminProduct) => void;
  noBorder?: boolean;
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function ProductsTable({
  products,
  total,
  isPending,
  isError,
  errorMessage,
  uiFilters,
  onSearchChange,
  onStatusChange,
  onDatePresetChange,
  onPageChange,
  selectedProduct,
  onSelectProduct,
  noBorder = false,
}: ProductsTableProps) {
  const totalPages = Math.ceil(total / uiFilters.limit);
  const startItem = total === 0 ? 0 : (uiFilters.page - 1) * uiFilters.limit + 1;
  const endItem = Math.min(uiFilters.page * uiFilters.limit, total);
  const panelOpen = selectedProduct !== null;

  return (
    <div className={noBorder ? "" : "overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]"}>

      {/* Header & Filter Bar */}
      <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white/90">Products List</h3>

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Search */}
          <div className="relative w-full sm:min-w-[200px] sm:w-auto">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path fillRule="evenodd" clipRule="evenodd" d="M3.042 9.374C3.042 5.877 5.877 3.042 9.375 3.042c3.498 0 6.333 2.835 6.333 6.332 0 3.497-2.835 6.332-6.333 6.332-3.498 0-6.333-2.835-6.333-6.332zm6.333-7.832C5.049 1.542 1.542 5.048 1.542 9.374c0 4.325 3.507 7.832 7.833 7.832 1.892 0 3.628-.671 4.982-1.788l2.82 2.82a.75.75 0 001.06-1.06l-2.817-2.818A7.795 7.795 0 0017.208 9.374c0-4.326-3.507-7.832-7.833-7.832z" fill="currentColor" />
              </svg>
            </span>
            <input
              type="text"
              value={uiFilters.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
            />
          </div>

          <div className="relative w-full sm:w-auto">
            <select
              value={uiFilters.status}
              onChange={(e) => onStatusChange(e.target.value as ProductStatus | "all")}
              className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm font-medium text-gray-700 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path d="M3.833 5.917L8 10.083l4.167-4.166" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>

          <DateRangePicker
            value={uiFilters.datePreset}
            dateFrom={uiFilters.dateFrom}
            dateTo={uiFilters.dateTo}
            onChange={onDatePresetChange}
          />

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Export (coming soon)"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-400 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-600 sm:w-auto"
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
              <path d="M10 3v10m0 0l-3-3m3 3l3-3M4 17h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-transparent">
              <th className="w-12 px-3 py-4 sm:px-6">
                <input
                  type="checkbox"
                  readOnly
                  aria-label="Pilih semua produk"
                  className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
              </th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[180px] max-w-[280px] w-full">
                Product Name
              </th>
              {!panelOpen && (
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[120px]">Seller</th>
              )}
              {!panelOpen && (
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-40">Category</th>
              )}
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[110px]">Status</th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[110px]">Price</th>
              {!panelOpen && (
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[70px]">Stock</th>
              )}
              <th className="w-12"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
            {isPending && (
              <tr>
                <td colSpan={panelOpen ? 5 : 8} className="px-6 py-16 text-center text-sm text-gray-500">Memuat produk...</td>
              </tr>
            )}
            {!isPending && isError && (
              <tr>
                <td colSpan={panelOpen ? 5 : 8} className="px-6 py-16 text-center text-sm text-error-500">{errorMessage}</td>
              </tr>
            )}
            {!isPending && !isError && products.length === 0 && (
              <tr>
                <td colSpan={panelOpen ? 5 : 8} className="px-6 py-16 text-center text-sm text-gray-500">Tidak ada produk ditemukan.</td>
              </tr>
            )}

            {!isPending && !isError && products.map((product) => {
              const isSelected = selectedProduct?._id === product._id;
              return (
                <tr
                  key={product._id}
                  onClick={() => onSelectProduct(product)}
                  className={`group cursor-pointer transition-colors ${
                    isSelected ? "bg-brand-50/50 dark:bg-brand-500/5" : "hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                  }`}
                >
                  <td className="px-3 py-4 sm:px-6" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      readOnly
                      aria-label={`Pilih ${product.name}`}
                      className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                    />
                  </td>

                  <td className="px-4 py-4 min-w-[180px] max-w-[280px]">
                    <div className="flex items-center gap-4">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-white dark:border-gray-800">
                        <SafeImage
                          src={product.image}
                          alt={product.name}
                          sizes="48px"
                          className="object-contain p-1"
                          fallback={
                            <div className="flex h-full w-full items-center justify-center bg-gray-100 text-[10px] font-semibold text-gray-400 dark:bg-gray-800 dark:text-gray-500">
                              {product.name.slice(0, 2).toUpperCase()}
                            </div>
                          }
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <span className="line-clamp-2 wrap-break-word text-sm font-bold text-gray-900 group-hover:text-brand-600 dark:text-white/90">
                          {product.name}
                        </span>
                        <span className="mt-0.5 line-clamp-1 wrap-break-word text-sm text-gray-500">
                          {product.brand ?? "—"}
                        </span>
                      </div>
                    </div>
                  </td>

                  {!panelOpen && (
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {product.seller ?? "—"}
                    </td>
                  )}
                  {!panelOpen && (
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {product.category ?? "—"}
                    </td>
                  )}
                  <td className="px-4 py-4"><StatusBadge status={product.status} /></td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">
                    {formatRupiah(product.price)}
                  </td>
                  {!panelOpen && <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{product.stock}</td>}

                  <td className="px-6 py-4 text-right">
                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                      isSelected ? "bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400" : "text-gray-400 group-hover:bg-gray-100 group-hover:text-gray-600 dark:group-hover:bg-gray-800"
                    }`}>
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                        <path fillRule="evenodd" clipRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" fill="currentColor" />
                      </svg>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > 0 && (
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-6 py-4 sm:flex-row dark:border-gray-800">
          <span className="text-sm text-gray-500">
            Showing <span className="font-semibold text-gray-900 dark:text-white">{startItem}</span> to{" "}
            <span className="font-semibold text-gray-900 dark:text-white">{endItem}</span> of{" "}
            <span className="font-semibold text-gray-900 dark:text-white">{total}</span> results
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => onPageChange(uiFilters.page - 1)}
              disabled={uiFilters.page === 1}
              className="flex min-h-11 min-w-11 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 sm:h-8 sm:w-8 sm:min-h-0 sm:min-w-0"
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
                const cur = uiFilters.page;
                pages.push(1);
                if (cur > 3) pages.push("…");
                for (let i = Math.max(2, cur - 1); i <= Math.min(totalPages - 1, cur + 1); i++) pages.push(i);
                if (cur < totalPages - 2) pages.push("…");
                pages.push(totalPages);
              }
              return pages.map((p, i) =>
                p === "…" ? (
                  <span key={`e-${i}`} className="flex min-h-11 min-w-11 items-center justify-center text-sm text-gray-400 sm:h-8 sm:w-8 sm:min-h-0 sm:min-w-0">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => onPageChange(p as number)}
                    className={`flex min-h-11 min-w-11 items-center justify-center rounded text-sm font-medium transition-colors sm:h-8 sm:w-8 sm:min-h-0 sm:min-w-0 ${
                      uiFilters.page === p ? "bg-brand-500 text-white" : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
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
              onClick={() => onPageChange(uiFilters.page + 1)}
              disabled={uiFilters.page === totalPages || totalPages === 0}
              className="flex min-h-11 min-w-11 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 sm:h-8 sm:w-8 sm:min-h-0 sm:min-w-0"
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