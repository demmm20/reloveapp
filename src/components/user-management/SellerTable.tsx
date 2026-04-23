"use client";

import type { Seller, SellerSort } from "@/types/seller";
import {
  formatDateId,
  formatRelativeTime,
  getSellerDisplayName,
  getVerifStatusConfig,
} from "@/utils/format";
import { SELLER_PAGE_SIZE } from "@/constants/seller";
import {
  SortableHeader,
  type SortDirection,
} from "@/components/user-management/SortableHeader";

const TableSkeleton = () => (
  <tbody>
    {Array.from({ length: SELLER_PAGE_SIZE }).map((_, i) => (
      <tr key={i} className="animate-pulse">
        {Array.from({ length: 7 }).map((__, j) => (
          <td key={j} className="px-3 py-4 sm:px-5">
            <div className="h-4 rounded bg-gray-100 dark:bg-gray-800" />
          </td>
        ))}
      </tr>
    ))}
  </tbody>
);

interface PaginationProps {
  page: number;
  total: number;
  onPageChange: (p: number) => void;
}

const Pagination = ({ page, total, onPageChange }: PaginationProps) => {
  const totalPages = Math.ceil(total / SELLER_PAGE_SIZE);
  const startItem = total === 0 ? 0 : (page - 1) * SELLER_PAGE_SIZE + 1;
  const endItem = Math.min(page * SELLER_PAGE_SIZE, total);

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
          aria-label="Previous page"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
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
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium focus:outline-none focus:ring-4 focus:ring-brand-500/10 ${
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
          aria-label="Next page"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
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

const STATUS_DOT: Record<Seller["verificationStatus"], string> = {
  active: "bg-success-500 dark:bg-success-400",
  under_review: "bg-warning-500 dark:bg-warning-400",
  suspended: "bg-error-500 dark:bg-error-400",
};

type SortableSellerColumn = "join" | "orders" | "activity";

// Map the table column + desired direction to the BE sort key.
const SORT_KEY: Record<
  SortableSellerColumn,
  { asc: SellerSort; desc: SellerSort }
> = {
  join: { asc: "oldest", desc: "newest" },
  orders: { asc: "orders_asc", desc: "orders_desc" },
  activity: { asc: "activity_asc", desc: "activity_desc" },
};

// Inverse: given the active sort, figure out which column (if any) it's
// on and which direction it represents.
const directionFor = (
  column: SortableSellerColumn,
  sort: SellerSort,
): SortDirection => {
  const keys = SORT_KEY[column];
  if (sort === keys.asc) return "asc";
  if (sort === keys.desc) return "desc";
  return null;
};

const ariaSortFor = (
  column: SortableSellerColumn,
  sort: SellerSort,
): "ascending" | "descending" | "none" => {
  const dir = directionFor(column, sort);
  return dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none";
};

type SellerTableProps = {
  sellers: Seller[];
  total: number;
  page: number;
  onPageChange: (p: number) => void;
  search: string;
  onSearchChange: (val: string) => void;
  sort: SellerSort;
  onSortChange: (next: SellerSort) => void;
  isLoading: boolean;
  isError: boolean;
  onSelectSeller: (id: string) => void;
};

export const SellerTable = ({
  sellers,
  total,
  page,
  onPageChange,
  search,
  onSearchChange,
  sort,
  onSortChange,
  isLoading,
  isError,
  onSelectSeller,
}: SellerTableProps) => {
  // Clicking a sortable header toggles between this column's desc → asc →
  // desc. On first click of a fresh column, start with desc.
  const toggle = (column: SortableSellerColumn) => {
    const current = directionFor(column, sort);
    const keys = SORT_KEY[column];
    onSortChange(current === "desc" ? keys.asc : keys.desc);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex flex-col justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center dark:border-gray-800">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Seller List
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kelola dan pantau seluruh seller Relove.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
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
              placeholder="Search name, username, email..."
              aria-label="Search sellers by name, username, or email"
              className="h-10 w-full rounded-lg border border-gray-300 bg-transparent py-2 pr-4 pl-9 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
            <tr>
              <th className="whitespace-nowrap px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 sm:px-5">
                Name
              </th>
              <th
                className="whitespace-nowrap px-3 py-3 text-left sm:px-5"
                aria-sort={ariaSortFor("join", sort)}
              >
                <SortableHeader
                  label="Join Date"
                  direction={directionFor("join", sort)}
                  onToggle={() => toggle("join")}
                />
              </th>
              <th className="whitespace-nowrap px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 sm:px-5">
                Verify Status
              </th>
              <th className="whitespace-nowrap px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 sm:px-5">
                Total Products
              </th>
              <th
                className="whitespace-nowrap px-3 py-3 text-left sm:px-5"
                aria-sort={ariaSortFor("orders", sort)}
              >
                <SortableHeader
                  label={
                    <span className="flex flex-col leading-tight">
                      <span>Orders Received</span>
                      <span className="text-[10px] font-normal text-gray-400 dark:text-gray-500">
                        (Completed)
                      </span>
                    </span>
                  }
                  ariaLabel="Orders Received"
                  direction={directionFor("orders", sort)}
                  onToggle={() => toggle("orders")}
                />
              </th>
              <th
                className="whitespace-nowrap px-3 py-3 text-left sm:px-5"
                aria-sort={ariaSortFor("activity", sort)}
              >
                <SortableHeader
                  label="Last Activity"
                  direction={directionFor("activity", sort)}
                  onToggle={() => toggle("activity")}
                />
              </th>
              <th className="whitespace-nowrap px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 sm:px-5">
                Actions
              </th>
            </tr>
          </thead>

          {isLoading ? (
            <TableSkeleton />
          ) : isError ? (
            <tbody>
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-10 text-center text-sm text-error-500 sm:px-5"
                >
                  Gagal memuat data. Silakan refresh halaman.
                </td>
              </tr>
            </tbody>
          ) : sellers.length === 0 ? (
            <tbody>
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-10 text-center text-sm text-gray-400 sm:px-5"
                >
                  Tidak ada seller ditemukan.
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {sellers.map((seller) => {
                const statusConfig = getVerifStatusConfig(
                  seller.verificationStatus,
                );
                return (
                  <tr
                    key={seller._id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-900"
                  >
                    <td className="whitespace-nowrap px-3 py-4 sm:px-5">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-800 dark:text-white/90">
                          {getSellerDisplayName(seller)}
                        </span>
                        {seller.username && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            @{seller.username}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-600 dark:text-gray-400 sm:px-5">
                      {formatDateId(seller.sellerRegisteredAt)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 sm:px-5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${statusConfig.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[seller.verificationStatus]}`}
                        />
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-600 dark:text-gray-400 sm:px-5">
                      {seller.productCount}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 sm:px-5">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {seller.totalOrdersReceived}
                      </span>
                      <span className="ml-2 text-xs text-gray-400 dark:text-gray-500">
                        ({seller.totalOrdersCompleted} completed)
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-600 dark:text-gray-400 sm:px-5">
                      {formatRelativeTime(seller.lastActivity)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 sm:px-5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSeller(seller._id);
                        }}
                        className="text-sm font-medium text-brand-500 hover:text-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:text-brand-400"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>
      </div>

      <Pagination page={page} total={total} onPageChange={onPageChange} />
    </div>
  );
};
