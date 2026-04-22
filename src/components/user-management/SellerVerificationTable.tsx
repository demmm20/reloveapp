// src/components/user-management/SellerVerificationTable.tsx
"use client";

import type { SellerRegistration } from "@/types/sellerVerification";
import type { DateRangeValue } from "@/constants/sellerVerification";
import {
  DATE_RANGE_OPTIONS,
  SELLER_VERIFICATION_PAGE_SIZE,
} from "@/constants/sellerVerification";
import {
  formatDateId,
  formatDateTimeId,
  getRegistrationStatusConfig,
} from "@/utils/format";

// ─── Skeleton ────────────────────────────────────────────────────────────────

const TABLE_SKELETON_COLS = [
  "name",
  "identity",
  "joinDate",
  "verifStatus",
  "submittedAt",
  "actions",
];

const TableSkeleton = () => (
  <tbody>
    {Array.from({ length: SELLER_VERIFICATION_PAGE_SIZE }).map((_, i) => (
      <tr key={`skeleton-row-${i}`} className="animate-pulse">
        {TABLE_SKELETON_COLS.map((col) => (
          <td key={col} className="px-3 py-4 sm:px-5">
            <div className="h-4 rounded bg-gray-100 dark:bg-gray-800" />
          </td>
        ))}
      </tr>
    ))}
  </tbody>
);

// ─── Pagination ───────────────────────────────────────────────────────────────

interface PaginationProps {
  page: number;
  total: number;
  onPageChange: (p: number) => void;
}

const Pagination = ({ page, total, onPageChange }: PaginationProps) => {
  const totalPages = Math.ceil(total / SELLER_VERIFICATION_PAGE_SIZE);
  const startItem =
    total === 0 ? 0 : (page - 1) * SELLER_VERIFICATION_PAGE_SIZE + 1;
  const endItem = Math.min(page * SELLER_VERIFICATION_PAGE_SIZE, total);

  const pageNumbers = Array.from(
    { length: Math.min(5, totalPages) },
    (_, i) => {
      const start = Math.max(1, Math.min(page - 2, totalPages - 4));
      return start + i;
    },
  ).filter((n) => n >= 1 && n <= totalPages);

  return (
    <div className="flex flex-col items-center justify-between border-t border-gray-200 px-5 py-4 sm:flex-row dark:border-gray-800">
      <span className="pb-3 text-sm font-medium text-gray-500 dark:text-gray-400 sm:pb-0">
        Showing {startItem} to {endItem} of {total}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
        >
          <svg
            className="fill-current"
            width="16"
            height="16"
            viewBox="0 0 20 20"
          >
            <path d="M2.58203 9.99868C2.58174 10.1909 2.6549 10.3833 2.80152 10.53L7.9818 15.5301C8.27479 15.8231 8.74967 15.8233 9.04266 15.5305C9.33566 15.2377 9.33583 14.7629 9.04304 14.4699L5.13911 10.7472L16.6665 10.7472C17.0807 10.7472 17.4165 10.4114 17.4165 9.99715C17.4165 9.58294 17.0807 9.24715 16.6665 9.24715L5.14456 9.24715L9.04304 5.53016C9.33583 5.23717 9.33566 4.7623 9.04266 4.4695C8.74967 4.1767 8.27479 4.17685 7.98199 4.46984L2.84069 9.43049C2.68224 9.568 2.58203 9.77087 2.58203 9.99715Z" />
          </svg>
        </button>
        {pageNumbers.map((n) => (
          <button
            key={n}
            onClick={() => onPageChange(n)}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium ${
              page === n
                ? "bg-brand-500 text-white"
                : "text-gray-700 hover:bg-brand-500 hover:text-white dark:text-gray-400"
            }`}
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages || totalPages === 0}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
        >
          <svg
            className="fill-current"
            width="16"
            height="16"
            viewBox="0 0 20 20"
          >
            <path d="M17.4165 9.9986C17.4168 10.1909 17.3437 10.3832 17.197 10.53L12.2004 15.5301C11.9076 15.8231 11.4327 15.8233 11.1397 15.5305C10.8467 15.2377 10.8465 14.7629 11.1393 14.4699L14.8594 10.7472L3.33203 10.7472C2.91782 10.7472 2.58203 10.4114 2.58203 9.99715C2.58203 9.58294 2.91782 9.24715 3.33203 9.24715L14.854 9.24715L11.1393 5.53016C10.8465 5.23717 10.8467 4.7623 11.1397 4.4695C11.4327 4.1767 11.9075 4.17685 12.2003 4.46984L17.1578 9.43049C17.3163 9.568 17.4165 9.77087 17.4165 9.99715Z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

// ─── Props ────────────────────────────────────────────────────────────────────

type SellerVerificationTableProps = {
  items: SellerRegistration[];
  total: number;
  page: number;
  onPageChange: (p: number) => void;
  search: string;
  onSearchChange: (val: string) => void;
  dateRange: DateRangeValue;
  onDateRangeChange: (val: DateRangeValue) => void;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  onSelectItem: (userId: string) => void;
  onViewIdentity: (userId: string) => void;
  onApprove: (userId: string) => void;
  onDecline: (userId: string, reason: string) => void;
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export const SellerVerificationTable = ({
  items,
  total,
  page,
  onPageChange,
  search,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  isLoading,
  isError,
  isFetching,
  onSelectItem,
  onViewIdentity,
  onApprove,
  onDecline,
}: SellerVerificationTableProps) => {
  const handleExport = () => {
    // TODO RA-XX: implement export CSV
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center dark:border-gray-800">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Date Range */}
          <div className="relative w-full sm:w-44">
            <select
              value={dateRange}
              onChange={(e) =>
                onDateRangeChange(e.target.value as DateRangeValue)
              }
              className="h-10 w-full appearance-none rounded-lg border border-gray-300 bg-white py-2 pr-8 pl-3 text-sm text-gray-700 focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
            >
              {DATE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-400">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path
                  d="M5 7.5L10 12.5L15 7.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400">
              <svg
                className="fill-current"
                width="18"
                height="18"
                viewBox="0 0 20 20"
              >
                <path d="M3.04199 9.37363C3.04199 5.87693 5.87735 3.04199 9.37533 3.04199C12.8733 3.04199 15.7087 5.87693 15.7087 9.37363C15.7087 12.8703 12.8733 15.7053 9.37533 15.7053C5.87735 15.7053 3.04199 12.8703 3.04199 9.37363ZM9.37533 1.54199C5.04926 1.54199 1.54199 5.04817 1.54199 9.37363C1.54199 13.6991 5.04926 17.2053 9.37533 17.2053C11.2676 17.2053 13.0032 16.5344 14.3572 15.4176L17.1773 18.238C17.4702 18.5309 17.945 18.5309 18.2379 18.238C18.5308 17.9451 18.5309 17.4703 18.238 17.1773L15.4182 14.3573C16.5367 13.0033 17.2087 11.2669 17.2087 9.37363C17.2087 5.04817 13.7014 1.54199 9.37533 1.54199Z" />
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search..."
              className="h-10 w-full rounded-lg border border-gray-300 bg-transparent py-2 pr-4 pl-9 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
            />
          </div>

          {/* Export */}
          <button
            onClick={handleExport}
            disabled={isLoading || items.length === 0}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/5"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M16.667 13.3333V15.4166C16.667 16.1069 16.1074 16.6666 15.417 16.6666H4.58295C3.89259 16.6666 3.33295 16.1069 3.33295 15.4166V13.3333M10.0013 13.3333L10.0013 3.33325M6.14547 9.47942L9.99951 13.331L13.8538 9.47942"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left">
          <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
            <tr>
              {[
                "Name",
                "Identity",
                "Join Date",
                "Verif Status",
                "Submitted At",
                "Actions",
              ].map((col) => (
                <th
                  key={col}
                  className="whitespace-nowrap px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 sm:px-5"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          {isLoading ? (
            <TableSkeleton />
          ) : isError ? (
            <tbody>
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-10 text-center text-sm text-error-500 sm:px-5"
                >
                  Failed to load data. Please refresh the page.
                </td>
              </tr>
            </tbody>
          ) : items.length === 0 ? (
            <tbody>
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-10 text-center text-sm text-gray-400 sm:px-5"
                >
                  No pending verifications found.
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {items.map((item) => {
                const statusConfig = getRegistrationStatusConfig(
                  item.verifStatus,
                );
                return (
                  <tr
                    key={item.userId}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-900"
                  >
                    {/* Name */}
                    <td className="whitespace-nowrap px-3 py-4 sm:px-5">
                      <button
                        onClick={() => onSelectItem(item.userId)}
                        className="text-left cursor-pointer focus:outline-none group"
                      >
                        <div className="text-sm font-semibold text-gray-800 dark:text-white/90 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                          {item.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors">
                          {item.username}
                        </div>
                      </button>
                    </td>

                    {/* Identity */}
                    <td className="whitespace-nowrap px-3 py-4 sm:px-5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewIdentity(item.userId);
                        }}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                      >
                        View
                      </button>
                    </td>

                    {/* Join Date */}
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-600 dark:text-gray-400 sm:px-5">
                      {formatDateId(item.joinDate)}
                    </td>

                    {/* Verif Status */}
                    <td className="whitespace-nowrap px-3 py-4 sm:px-5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${statusConfig.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            item.verifStatus === "active"
                              ? "bg-success-500 dark:bg-success-400"
                              : item.verifStatus === "pending"
                                ? "bg-warning-500 dark:bg-warning-400"
                                : "bg-error-500 dark:bg-error-400"
                          }`}
                        />
                        {statusConfig.label}
                      </span>
                    </td>

                    {/* Submitted At */}
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-600 dark:text-gray-400 sm:px-5">
                      {formatDateTimeId(item.submittedAt)}
                    </td>

                    {/* Actions */}
                    <td
                      className="whitespace-nowrap px-3 py-4 sm:px-5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onApprove(item.userId)}
                          disabled={item.verifStatus !== "pending"}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                            item.verifStatus === "pending"
                              ? "border-success-300 text-success-600 hover:bg-success-50 dark:border-success-700 dark:text-success-400 dark:hover:bg-success-500/10"
                              : "border-gray-300 text-gray-400 cursor-not-allowed dark:border-gray-700"
                          }`}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => onDecline(item.userId, "")}
                          disabled={item.verifStatus !== "pending"}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                            item.verifStatus === "pending"
                              ? "border-error-300 text-error-600 hover:bg-error-50 dark:border-error-700 dark:text-error-400 dark:hover:bg-error-500/10"
                              : "border-gray-300 text-gray-400 cursor-not-allowed dark:border-gray-700"
                          }`}
                        >
                          Decline
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>
      </div>

      {/* Pagination */}
      {isFetching && !isLoading && (
        <div className="border-t border-gray-200 px-5 py-2 text-xs text-gray-400 dark:border-gray-800">
          Refreshing...
        </div>
      )}
      <Pagination page={page} total={total} onPageChange={onPageChange} />
    </div>
  );
};
