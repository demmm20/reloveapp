// src/components/user-management/BuyerDetailPanel.tsx
"use client";

import { useState, useEffect, type ReactNode } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Image from "next/image";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import {
  getBuyerDetail,
  sendBuyerPushNotification,
} from "@/service/buyerService";
import { formatDateId, formatRupiah } from "@/utils/format";
import { devConsole } from "@/utils/devConsole";
import type { BuyerDetail } from "@/types/buyer";
import { useRouter } from "next/navigation";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getInitials = (detail: BuyerDetail): string => {
  const first = detail.firstName?.[0] ?? "";
  const last = detail.lastName?.[0] ?? "";
  return (first + last).toUpperCase() || detail.username[0].toUpperCase();
};

const STATUS_CONFIG: Record<
  BuyerDetail["accountStatus"],
  { label: string; className: string }
> = {
  active: {
    label: "Active",
    className:
      "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400",
  },
  suspended: {
    label: "Suspended",
    className:
      "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400",
  },
  deleted: {
    label: "Deleted",
    className:
      "bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-400",
  },
};

// ─── Push Notif Modal ─────────────────────────────────────────────────────────

interface PushNotifModalProps {
  isOpen: boolean;
  onClose: () => void;
  buyerId: string;
  buyerName: string;
}

const TITLE_MAX = 100;
const BODY_MAX = 500;

const PushNotifModal = ({
  isOpen,
  onClose,
  buyerId,
  buyerName,
}: PushNotifModalProps) => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: () => sendBuyerPushNotification(buyerId, { title, body }),
    onSuccess: (res) => {
      if (res.devicesNotified === 0) {
        setFeedback({
          type: "warning",
          message:
            "Notifikasi terkirim, tapi buyer ini belum punya device terdaftar.",
        });
      } else {
        setFeedback({
          type: "success",
          message: `Notifikasi berhasil dikirim ke ${res.devicesNotified} device.`,
        });
      }
    },
    onError: () => {
      setFeedback({
        type: "error",
        message: "Gagal mengirim notifikasi. Silakan coba lagi.",
      });
    },
  });

  const handleClose = () => {
    setTitle("");
    setBody("");
    setFeedback(null);
    onClose();
  };

  const isValid = title.trim().length > 0 && body.trim().length > 0;

  const FEEDBACK_CLASS = {
    success:
      "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400",
    warning:
      "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400",
    error:
      "bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-400",
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="relative w-full max-w-[520px] m-5 sm:m-0 rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900"
    >
      <div>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-1">
          Push Notification
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Kirim notifikasi ke semua device aktif milik
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {buyerName}
          </span>
          .
        </p>

        {/* Feedback */}
        {feedback && (
          <div
            className={`mb-4 rounded-xl px-4 py-3 text-sm font-medium ${FEEDBACK_CLASS[feedback.type]}`}
          >
            {feedback.message}
          </div>
        )}

        <div className="flex flex-col gap-4">
          {/* Title */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Judul
              <span className="text-xs font-normal text-gray-400">
                (maks. {TITLE_MAX} karakter)
              </span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, TITLE_MAX))}
              placeholder="Ada promo spesial buat kamu!"
              disabled={isPending}
              className="h-10 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90 dark:placeholder:text-white/30"
            />
            <p className="mt-1 text-right text-xs text-gray-400">
              {title.length}/{TITLE_MAX}
            </p>
          </div>

          {/* Body */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Pesan
              <span className="text-xs font-normal text-gray-400">
                (maks. {BODY_MAX} karakter)
              </span>
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value.slice(0, BODY_MAX))}
              placeholder="Yuk cek produk terbaru di Relove sekarang."
              rows={4}
              disabled={isPending}
              className="w-full resize-none rounded-lg border border-gray-300 bg-transparent px-3 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90 dark:placeholder:text-white/30"
            />
            <p className="mt-1 text-right text-xs text-gray-400">
              {body.length}/{BODY_MAX}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={handleClose}
            disabled={isPending}
            className="flex h-10 w-full items-center justify-center rounded-lg border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 sm:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/5"
          >
            Batal
          </button>
          <button
            onClick={() => mutate()}
            disabled={!isValid || isPending}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 sm:w-auto"
          >
            {isPending ? "Mengirim..." : "Kirim Notifikasi"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// ─── Panel Skeleton ───────────────────────────────────────────────────────────

const PanelSkeleton = () => (
  <div className="flex flex-col items-center gap-4 animate-pulse px-6 pt-8 pb-6">
    <div className="h-20 w-20 rounded-full bg-gray-100 dark:bg-gray-800" />
    <div className="h-5 w-32 rounded bg-gray-100 dark:bg-gray-800" />
    <div className="h-4 w-24 rounded bg-gray-100 dark:bg-gray-800" />
    <div className="mt-4 w-full space-y-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex justify-between">
          <div className="h-4 w-24 rounded bg-gray-100 dark:bg-gray-800" />
          <div className="h-4 w-32 rounded bg-gray-100 dark:bg-gray-800" />
        </div>
      ))}
    </div>
  </div>
);

// ─── Info Row ─────────────────────────────────────────────────────────────────

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="flex items-start justify-between gap-4 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
    <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">
      {label}
    </span>
    <span className="text-sm font-medium text-gray-800 dark:text-white/90 text-right break-all">
      {value ?? "—"}
    </span>
  </div>
);

// ─── Main Panel ───────────────────────────────────────────────────────────────

interface BuyerDetailPanelProps {
  buyerId: string;
  onClose: () => void;
}

export const BuyerDetailPanel = ({
  buyerId,
  onClose,
}: BuyerDetailPanelProps) => {
  const router = useRouter();
  const pushModal = useModal();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["buyer-detail", buyerId],
    queryFn: () => getBuyerDetail(buyerId),
    staleTime: 60_000,
  });

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const displayName = data
    ? [data.firstName, data.lastName].filter(Boolean).join(" ") || data.username
    : "";

  return (
    <>
      {/* Panel */}
      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        {/* Panel Body */}
        <div className="overflow-y-auto">
          {isLoading ? (
            <PanelSkeleton />
          ) : isError || !data ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
              <p className="text-sm text-error-500 dark:text-error-400">
                Gagal memuat detail buyer.
              </p>
              <p className="text-xs text-gray-400">Silakan coba lagi.</p>
            </div>
          ) : (
            <>
              {/* Avatar + Name */}
              <div className="relative flex flex-col items-center gap-2 px-6 pt-8 pb-4">
                <button
                  onClick={onClose}
                  aria-label="Close panel"
                  className="absolute top-0 right-2 flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-3 focus:ring-brand-500/10 dark:hover:bg-gray-800"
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
                    {getInitials(data)}
                  </div>
                )}
                <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
                  {displayName}
                </h4>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  @{data.username}
                </span>
              </div>

              {/* Info Rows */}
              <div className="px-6 pb-2">
                <InfoRow label="Name" value={displayName || "—"} />
                <InfoRow label="Username" value={data.username} />
                <InfoRow label="Email" value={data.email} />
                <InfoRow label="Phone Number" value={data.phone} />
                <InfoRow
                  label="Join Date"
                  value={formatDateId(data.createdAt)}
                />
                <InfoRow
                  label="Account Status"
                  value={
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_CONFIG[data.accountStatus].className}`}
                    >
                      {STATUS_CONFIG[data.accountStatus].label}
                    </span>
                  }
                />
                <InfoRow label="Total Orders" value={data.totalOrders} />
                <InfoRow
                  label="Total Spent"
                  value={formatRupiah(data.totalSpent)}
                />
              </div>

              {/* CTA Buttons */}
              <div className="flex gap-3 px-6 py-5">
                <button
                  onClick={pushModal.openModal}
                  disabled={isLoading || isError}
                  className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                >
                  Push Notification
                </button>
                <button
                  onClick={() => {
                    router.push(`/buyers/${data._id}/orders`);
                  }}
                  disabled={isLoading || isError}
                  className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                >
                  Order History
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Push Notif Modal */}
      {data && (
        <PushNotifModal
          isOpen={pushModal.isOpen}
          onClose={pushModal.closeModal}
          buyerId={data._id}
          buyerName={displayName}
        />
      )}
    </>
  );
};
