// src/components/user-management/SellerKpiCards.tsx
"use client";

import Link from "next/link";
import type { SellerKpi } from "@/types/seller";

interface SellerKpiCardsProps {
  kpis: SellerKpi;
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export const SellerKpiCardsSkeleton = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 md:gap-6">
    {Array.from({ length: 3 }).map((_, i) => (
      <div
        key={i}
        className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
      >
        <div className="h-4 w-28 rounded bg-gray-100 dark:bg-gray-800" />
        <div className="mt-3 h-8 w-20 rounded bg-gray-100 dark:bg-gray-800" />
      </div>
    ))}
  </div>
);

// ─── Main ─────────────────────────────────────────────────────────────────────

export const SellerKpiCards = ({ kpis }: SellerKpiCardsProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 md:gap-6">
      {/* Total Seller */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">Total Seller</p>
        <div className="mt-3 flex items-end justify-between">
          <h4 className="text-2xl font-bold text-gray-800 dark:text-white/90">
            {kpis.totalSellers.toLocaleString("id-ID")}
          </h4>
        </div>
      </div>

      {/* Avg Product Per Seller */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Avg Product Per Seller
        </p>
        <div className="mt-3 flex items-end justify-between">
          <h4 className="text-2xl font-bold text-gray-800 dark:text-white/90">
            {kpis.avgProductsPerSeller.toLocaleString("id-ID")}
          </h4>
        </div>
      </div>

      {/* Pending Verification — full width di mobile, span di xl */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:col-span-2 xl:col-span-1 md:p-6">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Pending Verification
          </p>
          <h4 className="mt-3 text-2xl font-bold text-gray-800 dark:text-white/90">
            {kpis.pendingVerificationCount.toLocaleString("id-ID")}
          </h4>
        </div>
        <Link
          href="/users/pending-verification"
          className="flex h-10 w-full items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
        >
          Pending Seller Verifications
        </Link>
      </div>
    </div>
  );
};
