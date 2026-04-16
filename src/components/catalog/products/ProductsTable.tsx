"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  AdminProduct,
  ProductStatus,
  UseProductsReturn,
  DateRangePreset,
  PRESET_LABELS,
} from "@/hooks/useProducts";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// ── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ProductStatus }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
        <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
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

// ── Date Range Picker Dropdown ────────────────────────────────────────────────

interface DateRangePickerProps {
  value: DateRangePreset;
  dateFrom: string;
  dateTo: string;
  onChange: (preset: DateRangePreset, from?: string, to?: string) => void;
}

function DateRangePicker({ value, dateFrom, dateTo, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [customFrom, setFrom] = useState(dateFrom);
  const [customTo, setTo] = useState(dateTo);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const presets: DateRangePreset[] = ["7d", "30d", "90d", "custom"];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
      >
        {PRESET_LABELS[value]}
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className={`transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M3.833 5.917L8 10.083l4.167-4.166" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <div className="p-1.5">
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  if (preset !== "custom") {
                    onChange(preset);
                    setOpen(false);
                  } else {
                    onChange("custom", customFrom, customTo);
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
                  value={customFrom}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    onChange("custom", e.target.value, customTo);
                  }}
                  className="h-9 w-full rounded-md border border-gray-200 px-3 text-sm focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                />
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => {
                    setTo(e.target.value);
                    onChange("custom", customFrom, e.target.value);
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

// ── Types ─────────────────────────────────────────────────────────────────────

interface ProductsTableProps {
  hook: UseProductsReturn;
  selectedProduct: AdminProduct | null;
  onSelectProduct: (product: AdminProduct) => void;
  noBorder?: boolean;
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function ProductsTable({
  hook,
  selectedProduct,
  onSelectProduct,
  noBorder = false,
}: ProductsTableProps) {
  const {
    products, total, isLoading, error,
    filters, setSearch, setStatus, setDatePreset, setPage,
  } = hook;

  const totalPages = Math.ceil(total / filters.limit);
  const startItem = total === 0 ? 0 : (filters.page - 1) * filters.limit + 1;
  const endItem = Math.min(filters.page * filters.limit, total);

  // FIX: When panel is open, hide lower-priority columns to prevent layout overflow.
  // Columns hidden when panel active: Seller, Category, Stock (these are visible in the panel itself).
  // Essential columns always shown: Product Name, Status, Price.
  const panelOpen = selectedProduct !== null;

  return (
    <div className={noBorder ? "" : "overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]"}>

      {/* ── Header & Filter Bar ── */}
      <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white/90">
            Products List
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative min-w-[200px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path fillRule="evenodd" clipRule="evenodd" d="M3.042 9.374C3.042 5.877 5.877 3.042 9.375 3.042c3.498 0 6.333 2.835 6.333 6.332 0 3.497-2.835 6.332-6.333 6.332-3.498 0-6.333-2.835-6.333-6.332zm6.333-7.832C5.049 1.542 1.542 5.048 1.542 9.374c0 4.325 3.507 7.832 7.833 7.832 1.892 0 3.628-.671 4.982-1.788l2.82 2.82a.75.75 0 001.06-1.06l-2.817-2.818A7.795 7.795 0 0017.208 9.374c0-4.326-3.507-7.832-7.833-7.832z" fill="currentColor" />
              </svg>
            </span>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
            />
          </div>

          {/* Status */}
          <div className="relative hidden sm:block">
            <select
              value={filters.status}
              onChange={(e) => setStatus(e.target.value as ProductStatus | "all")}
              className="h-10 appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm font-medium text-gray-700 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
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

          {/* Date Range Picker */}
          <DateRangePicker
            value={filters.datePreset}
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            onChange={setDatePreset}
          />

          {/* Export — placeholder per RA-32 spec */}
          <button
            disabled
            title="Export (coming soon)"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-400 cursor-not-allowed dark:border-gray-700 dark:bg-gray-900 dark:text-gray-600"
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
              <path d="M10 3v10m0 0l-3-3m3 3l3-3M4 17h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Export
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto">
        {/*
          FIX: Added min-w-[560px] so columns don't squeeze to unreadable widths on small screens.
               The overflow-x-auto wrapper above handles horizontal scroll gracefully.
        */}
        <table className="w-full min-w-[560px] text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-transparent">
              {/* FIX: readOnly on header checkbox — no select-all state yet, suppresses React warning */}
              <th className="w-12 px-6 py-4">
                <input type="checkbox" readOnly className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
              </th>
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[200px] max-w-[250px]">
                  Product Name
                </th>
              {/*
                FIX: Seller & Category columns hidden when panel is open to reclaim space.
                     These fields are already visible in the detail panel, so no info loss.
              */}
              {!panelOpen && (
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[120px]">
                  Seller
                </th>
              )}
              {!panelOpen && (
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[160px]">
                  Category
                </th>
              )}
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[110px]">
                Status
              </th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[110px]">
                Price
              </th>
              {!panelOpen && (
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 min-w-[70px]">
                  Stock
                </th>
              )}
              <th className="w-12"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
            {isLoading && (
              <tr>
                <td colSpan={panelOpen ? 5 : 8} className="px-6 py-16 text-center text-sm text-gray-500">Memuat produk...</td>
              </tr>
            )}
            {!isLoading && error && (
              <tr>
                <td colSpan={panelOpen ? 5 : 8} className="px-6 py-16 text-center text-sm text-red-500">{error}</td>
              </tr>
            )}
            {!isLoading && !error && products.length === 0 && (
              <tr>
                <td colSpan={panelOpen ? 5 : 8} className="px-6 py-16 text-center text-sm text-gray-500">Tidak ada produk ditemukan.</td>
              </tr>
            )}

            {!isLoading && !error && products.map((product) => {
              const isSelected = selectedProduct?._id === product._id;
              return (
                <tr
                  key={product._id}
                  onClick={() => onSelectProduct(product)}
                  className={`group cursor-pointer transition-colors ${
                    isSelected ? "bg-brand-50/50 dark:bg-brand-500/5" : "hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                  }`}
                >
                  {/* Checkbox */}
                  <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" readOnly className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
                  </td>

                  {/* Product Name + Brand + Thumbnail */}
                  <td className="px-4 py-4 max-w-[480px] w-[480px]">
                    <div className="flex items-center gap-4">
                      <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-white dark:border-gray-800">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <span className="line-clamp-2 break-words text-sm font-bold text-gray-900 group-hover:text-brand-600 dark:text-white/90">
                          {product.name}
                        </span>
                        <span className="mt-0.5 line-clamp-1 break-words text-sm text-gray-500">
                          {product.brand}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Seller — hidden when panel open */}
                  {!panelOpen && (
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{product.seller}</td>
                  )}

                  {/* Category — hidden when panel open */}
                  {!panelOpen && (
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{product.category}</td>
                  )}

                  {/* Status */}
                  <td className="px-4 py-4"><StatusBadge status={product.status} /></td>

                  {/* Price */}
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">
                    {formatRupiah(product.price)}
                  </td>

                  {/* Stock — hidden when panel open */}
                  {!panelOpen && (
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{product.stock}</td>
                  )}

                  {/* Arrow */}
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

      {/* ── Pagination ── */}
      <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-6 py-4 sm:flex-row dark:border-gray-800">
        <span className="text-sm text-gray-500">
          Showing <span className="font-semibold text-gray-900 dark:text-white">{startItem}</span> to <span className="font-semibold text-gray-900 dark:text-white">{endItem}</span> of <span className="font-semibold text-gray-900 dark:text-white">{total}</span> results
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(filters.page - 1)}
            disabled={filters.page === 1}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" />
            </svg>
          </button>

          {(() => {
            const pages: (number | "…")[] = [];
            if (totalPages <= 7) {
              for (let i = 1; i <= totalPages; i++) pages.push(i);
            } else {
              const cur = filters.page;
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
                  onClick={() => setPage(p as number)}
                  className={`flex h-8 w-8 items-center justify-center rounded text-sm font-medium transition-colors ${
                    filters.page === p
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
            onClick={() => setPage(filters.page + 1)}
            disabled={filters.page === totalPages || totalPages === 0}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}