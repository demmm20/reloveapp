"use client";

import React from "react";
import type {
  BrandRequest,
  BrandRequestStatus,
} from "@/types/catalog";
import { formatDate } from "@/utils/format";
import { BrandRequestStatusBadge } from "./BrandRequestStatusBadge";

const STATUS_FILTERS: Array<{ value: "all" | BrandRequestStatus; label: string }> = [
  { value: "all", label: "All Status" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

interface BrandRequestsTableProps {
  requests: BrandRequest[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isPending: boolean;
  isError: boolean;
  errorMessage: string | null;
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: "all" | BrandRequestStatus;
  onStatusFilterChange: (value: "all" | BrandRequestStatus) => void;
  onPageChange: (page: number) => void;
  selectedId: string | null;
  onRowClick: (request: BrandRequest) => void;
}

export default function BrandRequestsTable({
  requests,
  total,
  page,
  pageSize,
  totalPages,
  isPending,
  isError,
  errorMessage,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onPageChange,
  selectedId,
  onRowClick,
}: BrandRequestsTableProps): React.ReactElement {
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white/90">
          Brand Requests
        </h3>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-[220px]">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M3.042 9.374C3.042 5.877 5.877 3.042 9.375 3.042c3.498 0 6.333 2.835 6.333 6.332 0 3.497-2.835 6.332-6.333 6.332-3.498 0-6.333-2.835-6.333-6.332zm6.333-7.832C5.049 1.542 1.542 5.048 1.542 9.374c0 4.325 3.507 7.832 7.833 7.832 1.892 0 3.628-.671 4.982-1.788l2.82 2.82a.75.75 0 001.06-1.06l-2.817-2.818A7.795 7.795 0 0017.208 9.374c0-4.326-3.507-7.832-7.833-7.832z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search brand name..."
              aria-label="Search brand requests"
              className="h-10 w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
            />
          </div>
          <div className="relative w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) =>
                onStatusFilterChange(e.target.value as "all" | BrandRequestStatus)
              }
              aria-label="Filter by status"
              className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm font-medium text-gray-700 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            >
              {STATUS_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3.833 5.917L8 10.083l4.167-4.166"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-transparent">
              <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Brand Name
              </th>
              <th className="w-32 px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Requested By
              </th>
              <th className="w-24 px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Products
              </th>
              <th className="w-28 px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Status
              </th>
              <th className="hidden w-28 px-3 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 lg:table-cell">
                Created
              </th>
              <th className="w-10" />
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
            {isPending && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-16 text-center text-sm text-gray-500"
                >
                  Memuat brand requests...
                </td>
              </tr>
            )}
            {!isPending && isError && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-16 text-center text-sm text-error-500"
                >
                  {errorMessage}
                </td>
              </tr>
            )}
            {!isPending && !isError && requests.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-16 text-center text-sm text-gray-500"
                >
                  Tidak ada brand request ditemukan.
                </td>
              </tr>
            )}

            {!isPending &&
              !isError &&
              requests.map((req) => {
                const isSelected = selectedId === req._id;
                const requesterCount = req.requestedBy.length;
                const productCount = req.productIds.length;
                return (
                  <tr
                    key={req._id}
                    onClick={() => onRowClick(req)}
                    className={`group cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-brand-50/50 dark:bg-brand-500/5"
                        : "hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                    }`}
                  >
                    <td className="px-3 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-semibold text-gray-900 group-hover:text-brand-600 dark:text-white/90">
                          {req.brandName}
                        </span>
                        {req.requestedCategoryIds.length > 0 && (
                          <span className="line-clamp-1 text-xs text-gray-500 dark:text-gray-400">
                            {req.requestedCategoryIds
                              .map((c) => c.name)
                              .join(" · ")}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {requesterCount === 0 ? (
                        "—"
                      ) : (
                        <span>
                          {requesterCount}{" "}
                          {requesterCount === 1 ? "seller" : "sellers"}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {productCount}
                    </td>
                    <td className="px-3 py-4">
                      <BrandRequestStatusBadge status={req.status} />
                    </td>
                    <td className="hidden px-3 py-4 text-sm text-gray-500 dark:text-gray-400 lg:table-cell">
                      {formatDate(req.createdAt)}
                    </td>
                    <td className="px-3 py-4 text-right">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-all ${
                          isSelected
                            ? "bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400"
                            : "text-gray-400 group-hover:bg-gray-100 group-hover:text-gray-600 dark:group-hover:bg-gray-800"
                        }`}
                        aria-hidden="true"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          fill="none"
                          className={`transition-transform duration-200 ${
                            isSelected ? "rotate-180" : ""
                          }`}
                        >
                          <path
                            d="M3.833 5.917L8 10.083l4.167-4.166"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {total > 0 && (
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-6 py-4 sm:flex-row dark:border-gray-800">
          <span className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {startItem}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {endItem}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {total}
            </span>{" "}
            requests
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                />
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
                for (
                  let i = Math.max(2, cur - 1);
                  i <= Math.min(totalPages - 1, cur + 1);
                  i++
                )
                  pages.push(i);
                if (cur < totalPages - 2) pages.push("…");
                pages.push(totalPages);
              }
              return pages.map((p, i) =>
                p === "…" ? (
                  <span
                    key={`e-${i}`}
                    className="flex h-8 w-8 items-center justify-center text-sm text-gray-400"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onPageChange(p as number)}
                    aria-current={page === p ? "page" : undefined}
                    className={`flex h-8 w-8 items-center justify-center rounded text-sm font-medium transition-colors ${
                      page === p
                        ? "bg-brand-500 text-white"
                        : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                    }`}
                  >
                    {p}
                  </button>
                ),
              );
            })()}
            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages || totalPages === 0}
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
