// src/components/user-management/SellerIdentityModal.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Modal } from "@/components/ui/modal";
import { InfoRow } from "@/components/user-management/InfoRow";
import { getSellerRegistrationIdentity } from "@/service/sellerVerificationService";
import { getSellerIdentityQueryKey } from "@/constants/sellerVerification";
import { formatDateId } from "@/utils/format";

// ─── Types ────────────────────────────────────────────────────────────────────

// type QualityValue = "ok" | "blurry" | "invalid";

// ─── QualityBadge ─────────────────────────────────────────────────────────────

// const QUALITY_CONFIG: Record<
//   QualityValue,
//   { label: string; className: string; icon: "check" | "cross" }
// > = {
//   ok: {
//     label: "Match with account",
//     className: "text-success-600 dark:text-success-400",
//     icon: "check",
//   },
//   blurry: {
//     label: "Blurry",
//     className: "text-error-600 dark:text-error-400",
//     icon: "cross",
//   },
//   invalid: {
//     label: "Invalid",
//     className: "text-error-600 dark:text-error-400",
//     icon: "cross",
//   },
// };

// const QualityBadge = ({ quality }: { quality: QualityValue }) => {
//   const config = QUALITY_CONFIG[quality];
//   return (
//     <span className={`flex items-center gap-1 text-xs font-medium ${config.className}`}>
//       {config.icon === "check" ? (
//         <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
//           <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//         </svg>
//       ) : (
//         <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
//           <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//         </svg>
//       )}
//       {config.label}
//     </span>
//   );
// };
// ─── ImageLightbox ────────────────────────────────────────────────────────────

interface ImageLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  title: string;
}

const ImageLightbox = ({
  isOpen,
  onClose,
  imageUrl,
  title,
}: ImageLightboxProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    showCloseButton={true}
    isFullscreen={false}
    className="relative w-full max-w-3xl m-4 sm:m-8 bg-black rounded-2xl overflow-hidden"
  >
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-5 py-3">
        <span className="text-sm font-medium text-white">{title}</span>
      </div>
      <div className="relative w-full" style={{ aspectRatio: "16/10" }}>
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="object-contain"
          sizes="(max-width: 768px) 100vw, 768px"
        />
      </div>
    </div>
  </Modal>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const ModalSkeleton = () => (
  <div className="animate-pulse">
    <div className="flex flex-col gap-6 sm:flex-row">
      {/* Pictures skeleton */}
      <div className="flex flex-col gap-4 sm:w-56 sm:shrink-0">
        {["ktp", "selfie"].map((type) => (
          <div key={type} className="flex flex-col gap-2">
            <div className="h-36 w-full rounded-xl bg-gray-100 dark:bg-gray-800" />
            <div className="h-4 w-24 rounded bg-gray-100 dark:bg-gray-800" />
            <div className="h-8 w-32 rounded-lg bg-gray-100 dark:bg-gray-800" />
          </div>
        ))}
      </div>
      {/* Identity skeleton */}
      <div className="flex-1 space-y-3 pt-1">
        {["name", "nik", "dob", "address", "email", "phone"].map((field) => (
          <div key={field} className="flex justify-between">
            <div className="h-4 w-24 rounded bg-gray-100 dark:bg-gray-800" />
            <div className="h-4 w-36 rounded bg-gray-100 dark:bg-gray-800" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Props ────────────────────────────────────────────────────────────────────

interface SellerIdentityModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
  onApprove: (userId: string) => void;
  onDecline: (userId: string, reason: string) => void;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export const SellerIdentityModal = ({
  isOpen,
  onClose,
  userId,
  onApprove,
  onDecline,
}: SellerIdentityModalProps) => {
  const [lightbox, setLightbox] = useState<{
    url: string;
    title: string;
  } | null>(null);
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data, isLoading, isError } = useQuery({
    queryKey: getSellerIdentityQueryKey(userId),
    queryFn: () => getSellerRegistrationIdentity(userId!),
    enabled: !!userId && isOpen,
    staleTime: 60_000,
  });
  const isPending = data?.verifStatus === "pending";

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        showCloseButton={true}
        className="relative w-full max-w-2xl m-4 sm:m-6 p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
      >
        {/* Warning Banner */}
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 dark:border-warning-500/20 dark:bg-warning-500/10">
          <svg
            className="mt-0.5 shrink-0 text-warning-500"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 9V13M12 17H12.01M10.29 3.86L1.82 18C1.64 18.3 1.55 18.64 1.55 18.99C1.55 20.1 2.45 21 3.56 21H20.44C21.55 21 22.45 20.1 22.45 18.99C22.45 18.64 22.36 18.3 22.18 18L13.71 3.86C13.53 3.56 13.28 3.31 12.98 3.13C11.95 2.55 10.65 2.9 10.29 3.86Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-sm text-warning-700 dark:text-warning-400">
            Review submitted documents carefully before approving verification.
          </p>
        </div>
        {/* Rejection Banner — only shown when status is rejected */}
        {data?.verifStatus === "rejected" && data?.rejectionReason && (
          <div className="mb-6 rounded-xl border border-error-200 bg-error-50 p-4 dark:border-error-500/20 dark:bg-error-500/10">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 shrink-0 text-error-500"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M12 8V12M12 16H12.01M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-semibold text-error-700 dark:text-error-400">
                  This seller was rejected
                </p>
                <p className="text-sm text-error-600 dark:text-error-300">
                  Reason: {data.rejectionReason}
                </p>
                {data.rejectedAt && (
                  <p className="mt-1 text-xs text-error-500">
                    Rejected on: {formatDateId(data.rejectedAt)}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Previous Rejection Banner — shown when status is pending but a prior rejection exists */}
        {data?.verifStatus === "pending" && data?.rejectionReason && (
          <div className="mb-6 rounded-xl border border-warning-200 bg-warning-50 p-4 dark:border-warning-500/20 dark:bg-warning-500/10">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 shrink-0 text-warning-500"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M12 8V12M12 16H12.01M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-semibold text-warning-700 dark:text-warning-400">
                  Previous Rejection History
                </p>
                <p className="text-sm text-warning-600 dark:text-warning-300">
                  Reason: {data.rejectionReason}
                </p>
                {data.rejectedAt && (
                  <p className="mt-1 text-xs text-warning-500">
                    Rejected on: {formatDateId(data.rejectedAt)}
                  </p>
                )}
                <p className="mt-1 text-xs text-warning-500">
                  Seller has re-uploaded documents, pending review again
                </p>
              </div>
            </div>
          </div>
        )}
        {/* Content */}
        {isLoading ? (
          <ModalSkeleton />
        ) : isError || !data ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
            <p className="text-sm text-error-500 dark:text-error-400">
              Failed to load identity data.
            </p>
            <p className="text-xs text-gray-400">Please close and try again.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6 sm:flex-row">
            {/* ── Left: Pictures ── */}
            <div className="flex flex-col gap-5 sm:w-52 sm:shrink-0">
              <p className="text-sm font-semibold text-gray-700 dark:text-white/80">
                Pictures
              </p>

              {/* KTP */}
              <div className="flex flex-col gap-2">
                <div
                  className="relative h-36 w-full cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
                  onClick={() =>
                    data.ktpImageUrl &&
                    setLightbox({ url: data.ktpImageUrl, title: "KTP" })
                  }
                >
                  {data.ktpImageUrl && (
                    <Image
                      src={data.ktpImageUrl}
                      alt="KTP"
                      fill
                      className="object-cover cursor-pointer transition hover:scale-105"
                      onClick={() =>
                        data.ktpImageUrl &&
                        setLightbox({ url: data.ktpImageUrl, title: "KTP" })
                      }
                    />
                  )}
                </div>
                <p className="text-xs font-medium text-gray-700 dark:text-white/80">
                  KTP
                </p>
                {/* <QualityBadge
                  quality={
                    data.nameMatchesAccount && data.ktpQuality === "ok"
                      ? "ok"
                      : data.ktpQuality
                  }
                /> */}
                <button
                  onClick={() =>
                    data.ktpImageUrl &&
                    setLightbox({ url: data.ktpImageUrl, title: "KTP" })
                  }
                  disabled={!data.ktpImageUrl}
                  className="flex h-8 w-fit items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                >
                  View Full Image
                </button>
              </div>

              {/* Selfie */}
              <div className="flex flex-col gap-2">
                <div
                  className="relative h-36 w-full cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
                  onClick={() =>
                    data.selfieImageUrl &&
                    setLightbox({
                      url: data.selfieImageUrl,
                      title: "Selfie with KTP",
                    })
                  }
                >
                  {data.selfieImageUrl && (
                    <Image
                      src={data.selfieImageUrl}
                      alt="Selfie with KTP"
                      fill
                      className="object-cover transition hover:scale-105"
                      sizes="208px"
                    />
                  )}
                </div>
                <p className="text-xs font-medium text-gray-700 dark:text-white/80">
                  Selfie with KTP
                </p>
                {/* <QualityBadge quality={data.selfieQuality} /> */}
                <button
                  onClick={() =>
                    data.selfieImageUrl &&
                    setLightbox({
                      url: data.selfieImageUrl,
                      title: "Selfie with KTP",
                    })
                  }
                  disabled={!data.selfieImageUrl}
                  className="flex h-8 w-fit items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                >
                  View Full Image
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="hidden w-px bg-gray-200 sm:block dark:bg-gray-700" />

            {/* ── Right: Identity Details ── */}
            <div className="flex-1">
              <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-white/80">
                Identity Details
              </p>
              <InfoRow
                label="Name"
                value={
                  <span className="flex items-center gap-2">
                    {data.name || "—"}
                    {/* {data.nameMatchesAccount && (
                      <span className="flex items-center gap-1 text-xs font-medium text-success-600 dark:text-success-400">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M5 13L9 17L19 7"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Match with account
                      </span>
                    )} */}
                  </span>
                }
              />
              <InfoRow label="NIK" value={data.nik || "—"} />
              <InfoRow
                label="Date of Birth"
                value={formatDateId(data.dateOfBirth) || "—"}
              />
              <InfoRow label="Address" value={data.address || "—"} />
              <InfoRow label="Email" value={data.email || "—"} />
              <InfoRow label="Phone Number" value={data.phone || "—"} />
            </div>
          </div>
        )}

        {/* Footer: Approve + Decline */}
        {!isLoading && !isError && data && userId && (
          <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row dark:border-gray-800">
            <button
              onClick={() => setShowApproveConfirm(true)}
              disabled={!isPending || isSubmitting}
              className={`flex h-11 flex-1 items-center justify-center rounded-xl border text-sm font-medium ${
                isPending
                  ? "border-success-300 text-success-600 hover:bg-success-50 dark:border-success-700 dark:text-success-400 dark:hover:bg-success-500/10"
                  : "border-gray-300 text-gray-400 cursor-not-allowed dark:border-gray-700"
              }`}
            >
              Approve
            </button>
            <button
              onClick={() => setShowRejectModal(true)}
              disabled={!isPending || isSubmitting}
              className={`flex h-11 flex-1 items-center justify-center rounded-xl border text-sm font-medium ${
                isPending
                  ? "border-error-300 text-error-600 hover:bg-error-50 dark:border-error-700 dark:text-error-400 dark:hover:bg-error-500/10"
                  : "border-gray-300 text-gray-400 cursor-not-allowed dark:border-gray-700"
              }`}
            >
              Decline
            </button>
          </div>
        )}
        {/* Confirm Approve Modal */}
        <Modal
          isOpen={showApproveConfirm}
          onClose={() => setShowApproveConfirm(false)}
          className="max-w-md p-6"
        >
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Approve Seller Verification
          </h3>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to approve {data?.name} as a seller?
          </p>
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => {
                setIsSubmitting(true);
                onApprove(userId!);
                setShowApproveConfirm(false);
                onClose();
                setIsSubmitting(false);
              }}
              className="flex-1 rounded-lg bg-success-500 px-4 py-2 text-sm font-medium text-white hover:bg-success-600"
            >
              Yes, Approve
            </button>
            <button
              onClick={() => setShowApproveConfirm(false)}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
            >
              Cancel
            </button>
          </div>
        </Modal>
        {/* Reject Modal with Reason */}
        <Modal
          isOpen={showRejectModal}
          onClose={() => {
            setShowRejectModal(false);
            setRejectReason("");
          }}
          className="max-w-md p-6"
        >
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Reject Seller Verification
          </h3>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Please provide a reason for rejection. This will be sent to the
            seller.
          </p>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Reason for rejection..."
            className="mt-4 h-28 w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-error-300 focus:outline-none focus:ring-3 focus:ring-error-500/10 dark:border-gray-700 dark:bg-gray-900"
          />
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => {
                if (!rejectReason.trim()) return;
                setIsSubmitting(true);
                onDecline(userId!, rejectReason);
                setShowRejectModal(false);
                setRejectReason("");
                onClose();
                setIsSubmitting(false);
              }}
              disabled={!rejectReason.trim()}
              className="flex-1 rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white hover:bg-error-600 disabled:opacity-50"
            >
              Confirm Reject
            </button>
            <button
              onClick={() => {
                setShowRejectModal(false);
                setRejectReason("");
              }}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </Modal>
      </Modal>

      {/* Lightbox */}
      {lightbox && (
        <ImageLightbox
          isOpen={!!lightbox}
          onClose={() => setLightbox(null)}
          imageUrl={lightbox.url}
          title={lightbox.title}
        />
      )}
    </>
  );
};
