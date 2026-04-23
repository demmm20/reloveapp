import type { Buyer } from "@/types/buyer";
import type { Seller, SellerVerificationStatus } from "@/types/seller";
import type { SellerRegistrationStatus } from "@/types/sellerVerification";

export const getBuyerDisplayName = (buyer: Buyer): string => {
  const full = [buyer.firstName, buyer.lastName].filter(Boolean).join(" ");
  return full || buyer.username;
};

export const getSellerDisplayName = (
  seller: Pick<Seller, "firstName" | "lastName" | "username" | "email" | "_id">,
): string => {
  const full = [seller.firstName, seller.lastName].filter(Boolean).join(" ");
  return full || seller.username || seller.email || seller._id;
};

export const formatDateId = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTimeId = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  const date = new Date(iso);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatRelativeTime = (iso: string | null | undefined): string => {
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

export const formatRupiah = (value: number): string =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

type StatusConfigKey = SellerVerificationStatus | "pending" | "rejected";

const VERIF_STATUS_CONFIG: Record<
  StatusConfigKey,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className:
      "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400",
  },
  active: {
    label: "Active",
    className:
      "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400",
  },
  under_review: {
    label: "Under Review",
    className:
      "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400",
  },
  suspended: {
    label: "Suspended",
    className:
      "bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-400",
  },
  rejected: {
    label: "Rejected",
    className:
      "bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-400",
  },
};

export const getVerifStatusConfig = (
  status: SellerVerificationStatus | "pending" | "rejected",
): { label: string; className: string } =>
  VERIF_STATUS_CONFIG[status] ?? VERIF_STATUS_CONFIG.active;

// BE returns cancelRate as a fraction (e.g. 0.25 = 25%).
export const formatCancelRate = (rate: number | null | undefined): string => {
  if (rate == null) return "—";
  return `${(rate * 100).toFixed(0)}%`;
};

// NEW: format date + time untuk kolom "Submitted At"
export const formatDateTimeId = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const getRegistrationStatusConfig = (
  status: SellerRegistrationStatus,
): { label: string; className: string } => {
  const map: Record<
    SellerRegistrationStatus,
    { label: string; className: string }
  > = {
    active: {
      label: "Active",
      className:
        "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400",
    },
    pending: {
      label: "Pending",
      className:
        "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400",
    },
    rejected: {
      label: "Rejected",
      className:
        "bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-400",
    },
  };
  return map[status] ?? map.pending;
};
