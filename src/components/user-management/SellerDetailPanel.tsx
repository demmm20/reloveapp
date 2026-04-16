// src/components/user-management/SellerDetailPanel.tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";
import {
  formatDateId,
  formatCancelRate,
  getVerifStatusConfig,
} from "@/utils/format";
import type { Seller } from "@/types/seller";
import Image from "next/image";

// ─── InfoRow ──────────────────────────────────────────────────────────────────

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-0 dark:border-gray-800">
    <span className="shrink-0 text-sm text-gray-500 dark:text-gray-400">
      {label}
    </span>
    <span className="break-all text-right text-sm font-medium text-gray-800 dark:text-white/90">
      {value ?? "—"}
    </span>
  </div>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const PanelSkeleton = () => (
  <div className="animate-pulse px-6 pb-6 pt-8">
    <div className="flex flex-col items-center gap-4">
      <div className="h-20 w-20 rounded-full bg-gray-100 dark:bg-gray-800" />
      <div className="h-5 w-32 rounded bg-gray-100 dark:bg-gray-800" />
      <div className="h-4 w-24 rounded bg-gray-100 dark:bg-gray-800" />
    </div>
    <div className="mt-6 space-y-3">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex justify-between">
          <div className="h-4 w-24 rounded bg-gray-100 dark:bg-gray-800" />
          <div className="h-4 w-32 rounded bg-gray-100 dark:bg-gray-800" />
        </div>
      ))}
    </div>
  </div>
);

// ─── Main ─────────────────────────────────────────────────────────────────────

interface SellerDetailPanelProps {
  seller: Seller;
  onClose: () => void;
}

export const SellerDetailPanel = ({
  seller,
  onClose,
}: SellerDetailPanelProps) => {
  const verifConfig = getVerifStatusConfig(seller.verificationStatus);
  const displayName = seller.username ?? seller.email ?? seller._id;

  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, []);

  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      {/* Avatar + Name */}
      <div className="relative flex flex-col items-center gap-2 px-6 pb-4 pt-8">
        <button
          onClick={onClose}
          aria-label="Tutup panel"
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M6.04289 16.5413C5.65237 16.9318 5.65237 17.565 6.04289 17.9555C6.43342 18.346 7.06658 18.346 7.45711 17.9555L11.9987 13.4139L16.5408 17.956C16.9313 18.3466 17.5645 18.3466 17.955 17.956C18.3455 17.5655 18.3455 16.9323 17.955 16.5418L13.4129 11.9997L17.955 7.4576C18.3455 7.06707 18.3455 6.43391 17.955 6.04338C17.5645 5.65286 16.9313 5.65286 16.5408 6.04338L11.9987 10.5855L7.45711 6.0439C7.06658 5.65338 6.43342 5.65338 6.04289 6.0439C5.65237 6.43442 5.65237 7.06759 6.04289 7.45811L10.5845 11.9997L6.04289 16.5413Z"
              fill="currentColor"
            />
          </svg>
        </button>

        {/* Avatar */}
        {seller.avatarUrl ? (
          <Image
            src={seller.avatarUrl}
            alt={displayName}
            width={80}
            height={80}
            className="h-20 w-20 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
            {(seller.username?.[0] ?? seller.email?.[0] ?? "S").toUpperCase()}
          </div>
        )}

        <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
          {displayName}
        </h4>
        {seller.username && (
          <span className="text-sm text-gray-500 dark:text-gray-400">
            @{seller.username}
          </span>
        )}
      </div>

      {/* Info Rows */}
      <div className="px-6 pb-2">
        <InfoRow label="Username" value={seller.username} />
        <InfoRow label="Email" value={seller.email} />
        <InfoRow label="Phone Number" value={seller.phone} />
        <InfoRow
          label="Join Date"
          value={formatDateId(seller.sellerRegisteredAt)}
        />
        <InfoRow
          label="Verification Status"
          value={
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${verifConfig.className}`}
            >
              {verifConfig.label}
            </span>
          }
        />
        <InfoRow label="Total Orders" value={seller.totalOrdersCompleted} />
        <InfoRow
          label="Cancel Rate"
          value={
            seller.cancelRate !== null && seller.cancelRate !== undefined
              ? `${seller.cancelRate}%`
              : "—"
          }
        />
      </div>

      {/* CTA Buttons */}
      <div className="flex gap-3 px-6 py-5">
        <button
          onClick={() => {
            if (process.env.NODE_ENV !== "production")
              console.log("[DEBUG] View Products:", seller._id);
          }}
          className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
        >
          View Products
        </button>
        <button
          onClick={() => {
            if (process.env.NODE_ENV !== "production")
              console.log("[DEBUG] View Orders:", seller._id);
          }}
          className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
        >
          View Orders
        </button>
      </div>
    </div>
  );
};
