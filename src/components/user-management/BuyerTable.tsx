// src/components/user-management/BuyerTable.tsx
"use client";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getBuyerList } from "@/service/buyerService";
import { Buyer, BuyerKpi } from "@/components/user-management/types";
import { BuyerKpiCards, BuyerKpiCardsSkeleton } from "./BuyerKpiCards";

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

// ─── Helpers ─────────────────────────────────────────────────────────────────

const getDisplayName = (buyer: Buyer): string => {
  const full = [buyer.firstName, buyer.lastName].filter(Boolean).join(" ");
  return full || buyer.username;
};

const formatDate = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatRelativeTime = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const TableSkeleton = () => (
  <TableBody>
    {Array.from({ length: PAGE_SIZE }).map((_, i) => (
      <TableRow key={i} className="animate-pulse">
        {Array.from({ length: 5 }).map((__, j) => (
          <TableCell key={j} className="px-5 py-4">
            <div className="h-4 rounded bg-gray-100 dark:bg-gray-800" />
          </TableCell>
        ))}
      </TableRow>
    ))}
  </TableBody>
);

interface PaginationProps {
  page: number;
  total: number;
  onPageChange: (p: number) => void;
}

const Pagination = ({ page, total, onPageChange }: PaginationProps) => {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const startItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, total);

  const pageNumbers = Array.from(
    { length: Math.min(5, totalPages) },
    (_, i) => {
      const delta = 2;
      const start = Math.max(1, Math.min(page - delta, totalPages - 4));
      return start + i;
    },
  ).filter((n) => n >= 1 && n <= totalPages);

  return (
    <div className="flex flex-col items-center justify-between border-t border-gray-200 px-5 py-4 sm:flex-row dark:border-gray-800">
      <span className="pb-3 text-sm font-medium text-gray-500 dark:text-gray-400 sm:pb-0">
        Showing{" "}
        <span className="text-gray-800 dark:text-white/90">{startItem}</span> to{" "}
        <span className="text-gray-800 dark:text-white/90">{endItem}</span> of{" "}
        <span className="text-gray-800 dark:text-white/90">{total}</span>
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/5"
        >
          <svg
            className="fill-current"
            width="16"
            height="16"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M2.58203 9.99868C2.58174 10.1909 2.6549 10.3833 2.80152 10.53L7.9818 15.5301C8.27479 15.8231 8.74967 15.8233 9.04266 15.5305C9.33566 15.2377 9.33583 14.7629 9.04304 14.4699L5.13911 10.7472L16.6665 10.7472C17.0807 10.7472 17.4165 10.4114 17.4165 9.99715C17.4165 9.58294 17.0807 9.24715 16.6665 9.24715L5.14456 9.24715L9.04304 5.53016C9.33583 5.23717 9.33566 4.7623 9.04266 4.4695C8.74967 4.1767 8.27479 4.17685 7.98199 4.46984L2.84069 9.43049C2.68224 9.568 2.58203 9.77087 2.58203 9.99715C2.58203 9.99766 2.58203 9.99817 2.58203 9.99868Z"
            />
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
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/5"
        >
          <svg
            className="fill-current"
            width="16"
            height="16"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M17.4165 9.9986C17.4168 10.1909 17.3437 10.3832 17.197 10.53L12.2004 15.5301C11.9076 15.8231 11.4327 15.8233 11.1397 15.5305C10.8467 15.2377 10.8465 14.7629 11.1393 14.4699L14.8594 10.7472L3.33203 10.7472C2.91782 10.7472 2.58203 10.4114 2.58203 9.99715C2.58203 9.58294 2.91782 9.24715 3.33203 9.24715L14.854 9.24715L11.1393 5.53016C10.8465 5.23717 10.8467 4.7623 11.1397 4.4695C11.4327 4.1767 11.9075 4.17685 12.2003 4.46984L17.1578 9.43049C17.3163 9.568 17.4165 9.77087 17.4165 9.99715C17.4165 9.99763 17.4165 9.99812 17.4165 9.9986Z"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

export const BuyerTable = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 400);
  };

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["buyer-list", debouncedSearch, page] as const,
    queryFn: () =>
      getBuyerList({ q: debouncedSearch || undefined, page, limit: PAGE_SIZE }),
    placeholderData: (prev) => prev,
  });

  const kpis: BuyerKpi | undefined = data?.kpis;

  const handleExport = () => {
    if (process.env.NODE_ENV !== "production") {
      console.log("[DEBUG] Export buyer list triggered");
    }
    // TODO: implement export CSV
  };

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Cards — data dari query yang sama, tidak fetch ulang */}
      {isLoading ? (
        <BuyerKpiCardsSkeleton />
      ) : kpis ? (
        <BuyerKpiCards kpis={kpis} />
      ) : null}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center dark:border-gray-800">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Buyer List
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Kelola dan pantau seluruh buyer Relove.
            </p>
          </div>
          <div className="flex gap-3">
            {/* Search */}
            <div className="relative">
              <span className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400">
                <svg
                  className="fill-current"
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M3.04199 9.37363C3.04199 5.87693 5.87735 3.04199 9.37533 3.04199C12.8733 3.04199 15.7087 5.87693 15.7087 9.37363C15.7087 12.8703 12.8733 15.7053 9.37533 15.7053C5.87735 15.7053 3.04199 12.8703 3.04199 9.37363ZM9.37533 1.54199C5.04926 1.54199 1.54199 5.04817 1.54199 9.37363C1.54199 13.6991 5.04926 17.2053 9.37533 17.2053C11.2676 17.2053 13.0032 16.5344 14.3572 15.4176L17.1773 18.238C17.4702 18.5309 17.945 18.5309 18.2379 18.238C18.5308 17.9451 18.5309 17.4703 18.238 17.1773L15.4182 14.3573C16.5367 13.0033 17.2087 11.2669 17.2087 9.37363C17.2087 5.04817 13.7014 1.54199 9.37533 1.54199Z"
                  />
                </svg>
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search..."
                className="h-10 w-64 rounded-lg border border-gray-300 bg-transparent py-2 pr-4 pl-9 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30"
              />
            </div>
            {/* Export */}
            <button
              onClick={handleExport}
              className="flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/5"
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

        {/* Table Content */}
        <div
          className={`overflow-x-auto custom-scrollbar transition-opacity ${isFetching && !isLoading ? "opacity-60" : ""}`}
        >
          <Table className="w-full">
            <TableHeader>
              <TableRow className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                <TableCell
                  isHeader
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap"
                >
                  Name
                </TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap"
                >
                  Join Date
                </TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap"
                >
                  Total Orders
                </TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap"
                >
                  Last Activity
                </TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  <span className="sr-only">Actions</span>
                </TableCell>
              </TableRow>
            </TableHeader>

            {isLoading ? (
              <TableSkeleton />
            ) : isError ? (
              <TableBody>
                <TableRow>
                  <TableCell className="px-5 py-10 text-center text-sm text-error-500 dark:text-error-400">
                    Gagal memuat data. Silakan refresh halaman.
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : data?.data.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell className="px-5 py-10 text-center text-sm text-gray-400 dark:text-gray-500">
                    Tidak ada buyer ditemukan.
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody className="divide-y divide-gray-200 dark:divide-gray-800">
                {data?.data.map((buyer) => (
                  <TableRow
                    key={buyer._id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-900"
                  >
                    <TableCell className="px-5 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-800 dark:text-white/90">
                          {getDisplayName(buyer)}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {buyer.username}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(buyer.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {buyer.totalOrders}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatRelativeTime(buyer.lastActivity)}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-4 whitespace-nowrap">
                      {/* EDIT — scope RA-16, placeholder dulu */}
                      <button className="text-sm font-medium text-brand-500 hover:text-brand-600 dark:text-brand-400">
                        EDIT
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            )}
          </Table>
        </div>

        {/* Pagination */}
        {data && (
          <Pagination
            page={page}
            total={data.paging.total}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
};
