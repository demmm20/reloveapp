"use client";

import { useEffect, type ReactNode } from "react";
import Image from "next/image";
import { useSellerDetail } from "@/hooks/useSellers";
import {
  formatCancelRate,
  formatDateId,
  getVerifStatusConfig,
} from "@/utils/format";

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

interface SellerDetailPanelProps {
  sellerId: string;
  onClose: () => void;
}

export const SellerDetailPanel = ({
  sellerId,
  onClose,
}: SellerDetailPanelProps) => {
  const { data, isLoading, isError } = useSellerDetail(sellerId);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const displayName = data
    ? [data.firstName, data.lastName].filter(Boolean).join(" ") ||
      data.username ||
      data.email ||
      data._id
    : "";

  const initial = data
    ? (data.firstName?.[0] ??
        data.username?.[0] ??
        data.email?.[0] ??
        "S"
      ).toUpperCase()
    : "S";

  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      {isLoading ? (
        <PanelSkeleton />
      ) : isError || !data ? (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
          <p className="text-sm text-error-500 dark:text-error-400">
            Gagal memuat detail seller.
          </p>
          <p className="text-xs text-gray-400">Silakan coba lagi.</p>
        </div>
      ) : (
        <>
          <div className="relative flex flex-col items-center gap-2 px-6 pb-4 pt-8">
            <button
              onClick={onClose}
              aria-label="Close panel"
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:hover:bg-gray-800"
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

            {data.avatarUrl ? (
              <Image
                src={data.avatarUrl}
                alt={displayName}
                width={80}
                height={80}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
                {initial}
              </div>
            )}

            <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
              {displayName}
            </h4>
            {data.username && (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                @{data.username}
              </span>
            )}
          </div>

          <div className="px-6 pb-2">
            <InfoRow label="Username" value={data.username} />
            <InfoRow label="Email" value={data.email} />
            <InfoRow label="Phone Number" value={data.phone} />
            <InfoRow
              label="Join Date"
              value={formatDateId(data.sellerRegisteredAt)}
            />
            <InfoRow
              label="Verification Status"
              value={(() => {
                const cfg = getVerifStatusConfig(data.verificationStatus);
                return (
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cfg.className}`}
                  >
                    {cfg.label}
                  </span>
                );
              })()}
            />
            <InfoRow
              label="Orders Received"
              value={data.totalOrdersReceived}
            />
            <InfoRow
              label="Orders Completed"
              value={data.totalOrdersCompleted}
            />
            <InfoRow
              label="Cancel Rate"
              value={formatCancelRate(data.cancelRate)}
            />
          </div>

          <div className="flex gap-3 px-6 py-5">
            {/* TODO RA-22: navigate to seller products page when route is ready */}
            <button
              disabled
              title="Coming soon"
              className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              View Products
            </button>
            {/* TODO RA-22: navigate to seller orders page when route is ready */}
            <button
              disabled
              title="Coming soon"
              className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              View Orders
            </button>
          </div>
        </>
      )}
    </div>
  );
};
