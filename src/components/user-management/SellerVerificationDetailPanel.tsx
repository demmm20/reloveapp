// src/components/user-management/SellerVerificationDetailPanel.tsx
"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  formatDateId,
  formatRupiah,
  getRegistrationStatusConfig,
} from "@/utils/format";
import type { SellerRegistration } from "@/types/sellerVerification";
import { InfoRow } from "@/components/user-management/InfoRow";
// ─── Props ────────────────────────────────────────────────────────────────────

interface SellerVerificationDetailPanelProps {
  item: SellerRegistration;
  onClose: () => void;
  onViewIdentity: (userId: string) => void;
  //   onApprove: (userId: string) => void;
  //   onDecline: (userId: string) => void;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export const SellerVerificationDetailPanel = ({
  item,
  onClose,
  onViewIdentity,
  //   onApprove,
  //   onDecline,
}: SellerVerificationDetailPanelProps) => {
  const verifConfig = getRegistrationStatusConfig(item.verifStatus);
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
          aria-label="Close panel"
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
        {item.avatarUrl ? (
          <Image
            src={item.avatarUrl}
            alt={item.name}
            width={80}
            height={80}
            className="h-20 w-20 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
            {item.name[0].toUpperCase()}
          </div>
        )}

        <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
          {item.name}
        </h4>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          @{item.username}
        </span>
      </div>

      {/* Info Rows */}
      <div className="px-6 pb-2">
        <InfoRow label="Name" value={item.name} />
        <InfoRow label="Username" value={item.username} />
        <InfoRow label="Email" value={item.email} />
        <InfoRow label="Phone Number" value={item.phone} />
        <InfoRow label="Join Date" value={formatDateId(item.joinDate)} />
        <InfoRow
          label="Account Status"
          value={
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                item.accountStatus === "active"
                  ? "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400"
                  : "bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-400"
              }`}
            >
              {item.accountStatus === "active" ? "Active" : "Suspended"}
            </span>
          }
        />
        <InfoRow
          label="Verif Status"
          value={
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${verifConfig.className}`}
            >
              {verifConfig.label}
            </span>
          }
        />
        <InfoRow label="Total Orders" value={item.totalOrders} />
        <InfoRow label="Total Spent" value={formatRupiah(item.totalSpent)} />
        {/* Rejection Reason — only shown when status is rejected */}
        {item.verifStatus === "rejected" && item.rejectionReason && (
          <div className="mt-3 rounded-lg border border-error-200 bg-error-50 p-3 dark:border-error-500/20 dark:bg-error-500/10">
            <p className="text-xs font-medium text-error-700 dark:text-error-400">
              Rejection Reason
            </p>
            <p className="text-sm text-error-600 dark:text-error-300">
              {item.rejectionReason}
            </p>
            {item.rejectedAt && (
              <p className="mt-1 text-xs text-error-500">
                Rejected on: {formatDateId(item.rejectedAt)}
              </p>
            )}
          </div>
        )}

        {/* Previous Rejection History — shown when status is pending but a prior rejection exists */}
        {item.verifStatus === "pending" && item.rejectionReason && (
          <div className="mt-3 rounded-lg border border-warning-200 bg-warning-50 p-3 dark:border-warning-500/20 dark:bg-warning-500/10">
            <p className="text-xs font-medium text-warning-700 dark:text-warning-400">
              ⚠️ Previous Rejection History
            </p>
            <p className="text-sm text-warning-600 dark:text-warning-300">
              Reason: {item.rejectionReason}
            </p>
            {item.rejectedAt && (
              <p className="mt-1 text-xs text-warning-500">
                Rejected on: {formatDateId(item.rejectedAt)}
              </p>
            )}
            <p className="mt-1 text-xs text-warning-500">
              Seller has re-uploaded documents, pending review again
            </p>
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="flex flex-col gap-3 px-6 py-5">
        <button
          onClick={() => onViewIdentity(item.userId)}
          className="flex h-10 w-full items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
        >
          View Identity Details
        </button>
        {/* <div className="flex gap-3">
          <button
            onClick={() => onApprove(item.userId)}
            className="flex h-10 flex-1 items-center justify-center rounded-lg border border-success-300 text-sm font-medium text-success-600 hover:bg-success-50 dark:border-success-700 dark:text-success-400 dark:hover:bg-success-500/10"
          >
            Approve
          </button>
          <button
            onClick={() => onDecline(item.userId)}
            className="flex h-10 flex-1 items-center justify-center rounded-lg border border-error-300 text-sm font-medium text-error-600 hover:bg-error-50 dark:border-error-700 dark:text-error-400 dark:hover:bg-error-500/10"
          >
            Decline
          </button>
        </div> */}
      </div>
    </div>
  );
};
