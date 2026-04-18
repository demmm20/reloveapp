import { ReturnStatus, type ReturnStatusValue } from "./types";

type BadgeColor =
  | "primary"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "light"
  | "dark";

interface StatusMeta {
  label: string;
  color: BadgeColor;
  description: string;
}

export const RETURN_STATUS_META: Record<ReturnStatusValue, StatusMeta> = {
  [ReturnStatus.PENDING_ADMIN_REVIEW]: {
    label: "Pending Admin Review",
    color: "warning",
    description: "Buyer baru submit, menunggu admin review pertama.",
  },
  [ReturnStatus.NEEDS_REVISION]: {
    label: "Needs Revision",
    color: "warning",
    description: "Admin meminta buyer melengkapi bukti / deskripsi.",
  },
  [ReturnStatus.FORWARDED_TO_SELLER]: {
    label: "Forwarded to Seller",
    color: "info",
    description: "Admin teruskan ke seller, menunggu respon.",
  },
  [ReturnStatus.SELLER_APPROVED]: {
    label: "Seller Approved",
    color: "success",
    description: "Seller menyetujui return (timeline only).",
  },
  [ReturnStatus.SELLER_REJECTED]: {
    label: "Seller Rejected",
    color: "error",
    description: "Seller menolak return (timeline only).",
  },
  [ReturnStatus.UNDER_ADMIN_REVIEW]: {
    label: "Under Admin Review",
    color: "warning",
    description: "Seller menolak, admin review ulang untuk putuskan.",
  },
  [ReturnStatus.NEEDS_SELLER_REVISION]: {
    label: "Needs Seller Revision",
    color: "warning",
    description: "Admin meminta seller lengkapi bukti banding.",
  },
  [ReturnStatus.RETURN_SHIPPING_PENDING]: {
    label: "Return Shipping Pending",
    color: "info",
    description: "Menunggu admin book kurir untuk pengembalian barang.",
  },
  [ReturnStatus.RETURN_AWAITING_PICKUP]: {
    label: "Awaiting Pickup",
    color: "info",
    description: "AWB dibuat, menunggu kurir ambil barang dari buyer.",
  },
  [ReturnStatus.RETURN_SHIPPED]: {
    label: "Return Shipped",
    color: "info",
    description: "Barang sedang dalam perjalanan ke seller.",
  },
  [ReturnStatus.RETURN_ON_DELIVERY]: {
    label: "On Delivery",
    color: "info",
    description: "Barang sedang diantar ke seller hari ini.",
  },
  [ReturnStatus.RETURN_DELIVERED]: {
    label: "Return Delivered",
    color: "primary",
    description: "Barang sampai di seller, menunggu verifikasi.",
  },
  [ReturnStatus.RETURN_VERIFIED]: {
    label: "Return Verified",
    color: "success",
    description: "Seller verifikasi OK (timeline only).",
  },
  [ReturnStatus.RETURN_DISPUTED]: {
    label: "Return Disputed",
    color: "error",
    description: "Seller dispute, admin review barang & bukti.",
  },
  [ReturnStatus.AWAITING_BUYER_DISPUTE_RESPONSE]: {
    label: "Awaiting Buyer Response",
    color: "warning",
    description: "Admin minta buyer kirim bukti packing.",
  },
  [ReturnStatus.BUYER_ACCEPTED_DISPUTE]: {
    label: "Buyer Accepted Dispute",
    color: "info",
    description: "Buyer concede, admin konfirmasi finansial.",
  },
  [ReturnStatus.REFUND_PROCESSING]: {
    label: "Refund Processing",
    color: "primary",
    description: "Refund sedang diproses ke buyer.",
  },
  [ReturnStatus.PARTIALLY_REFUNDED]: {
    label: "Partially Refunded",
    color: "success",
    description: "Partial refund selesai.",
  },
  [ReturnStatus.FULLY_REFUNDED]: {
    label: "Fully Refunded",
    color: "success",
    description: "Full refund selesai.",
  },
  [ReturnStatus.REJECTED]: {
    label: "Rejected",
    color: "error",
    description: "Return ditolak final, tidak ada refund.",
  },
  [ReturnStatus.CLOSED_BUYER_FAULT]: {
    label: "Closed (Buyer Fault)",
    color: "dark",
    description: "Dispute resolved: buyer salah, order selesai tanpa refund.",
  },
};

/** Statuses that appear as filter options in the admin queue. */
export const RETURN_STATUS_FILTER_OPTIONS: ReturnStatusValue[] = [
  ReturnStatus.PENDING_ADMIN_REVIEW,
  ReturnStatus.NEEDS_REVISION,
  ReturnStatus.FORWARDED_TO_SELLER,
  ReturnStatus.UNDER_ADMIN_REVIEW,
  ReturnStatus.NEEDS_SELLER_REVISION,
  ReturnStatus.RETURN_SHIPPING_PENDING,
  ReturnStatus.RETURN_AWAITING_PICKUP,
  ReturnStatus.RETURN_SHIPPED,
  ReturnStatus.RETURN_DELIVERED,
  ReturnStatus.RETURN_DISPUTED,
  ReturnStatus.AWAITING_BUYER_DISPUTE_RESPONSE,
  ReturnStatus.BUYER_ACCEPTED_DISPUTE,
  ReturnStatus.REFUND_PROCESSING,
  ReturnStatus.PARTIALLY_REFUNDED,
  ReturnStatus.FULLY_REFUNDED,
  ReturnStatus.REJECTED,
  ReturnStatus.CLOSED_BUYER_FAULT,
];

/** Available admin actions per status (what should be clickable on detail page). */
export const ADMIN_ACTIONS_BY_STATUS: Record<
  ReturnStatusValue,
  AdminActionKey[]
> = {
  [ReturnStatus.PENDING_ADMIN_REVIEW]: [
    "forward",
    "request-revision",
    "reject",
    "set-approved-items",
  ],
  [ReturnStatus.NEEDS_REVISION]: [],
  [ReturnStatus.FORWARDED_TO_SELLER]: ["set-approved-items"],
  [ReturnStatus.SELLER_APPROVED]: [],
  [ReturnStatus.SELLER_REJECTED]: [],
  [ReturnStatus.UNDER_ADMIN_REVIEW]: [
    "final-approve",
    "final-reject",
    "request-seller-revision",
    "set-approved-items",
  ],
  [ReturnStatus.NEEDS_SELLER_REVISION]: [],
  [ReturnStatus.RETURN_SHIPPING_PENDING]: [
    "book-shipping",
    "set-approved-items",
  ],
  [ReturnStatus.RETURN_AWAITING_PICKUP]: [],
  [ReturnStatus.RETURN_SHIPPED]: [],
  [ReturnStatus.RETURN_ON_DELIVERY]: [],
  [ReturnStatus.RETURN_DELIVERED]: [],
  [ReturnStatus.RETURN_VERIFIED]: [],
  [ReturnStatus.RETURN_DISPUTED]: [
    "request-buyer-dispute-evidence",
    "dispute-buyer-fault",
    "dispute-seller-fault",
    "set-approved-items",
  ],
  [ReturnStatus.AWAITING_BUYER_DISPUTE_RESPONSE]: [
    "dispute-buyer-fault",
    "dispute-seller-fault",
    "set-approved-items",
  ],
  [ReturnStatus.BUYER_ACCEPTED_DISPUTE]: [
    "dispute-buyer-fault",
    "dispute-seller-fault",
  ],
  [ReturnStatus.REFUND_PROCESSING]: [],
  [ReturnStatus.PARTIALLY_REFUNDED]: [],
  [ReturnStatus.FULLY_REFUNDED]: [],
  [ReturnStatus.REJECTED]: [],
  [ReturnStatus.CLOSED_BUYER_FAULT]: [],
};

export type AdminActionKey =
  | "forward"
  | "reject"
  | "request-revision"
  | "request-seller-revision"
  | "final-approve"
  | "final-reject"
  | "shipping-rates"
  | "book-shipping"
  | "dispute-buyer-fault"
  | "dispute-seller-fault"
  | "set-approved-items"
  | "request-buyer-dispute-evidence";

export const ADMIN_ACTION_META: Record<
  AdminActionKey,
  { label: string; tone: "primary" | "success" | "danger" | "neutral" }
> = {
  forward: { label: "Forward to Seller", tone: "primary" },
  reject: { label: "Reject Return", tone: "danger" },
  "request-revision": { label: "Request Buyer Revision", tone: "neutral" },
  "request-seller-revision": {
    label: "Request Seller Revision",
    tone: "neutral",
  },
  "final-approve": { label: "Side with Buyer", tone: "success" },
  "final-reject": { label: "Side with Seller", tone: "danger" },
  "shipping-rates": { label: "View Shipping Rates", tone: "neutral" },
  "book-shipping": { label: "Book Return Shipping", tone: "primary" },
  "dispute-buyer-fault": { label: "Rule Buyer at Fault", tone: "danger" },
  "dispute-seller-fault": { label: "Rule Seller at Fault", tone: "success" },
  "set-approved-items": { label: "Override Approved Qty", tone: "neutral" },
  "request-buyer-dispute-evidence": {
    label: "Request Buyer Packing Evidence",
    tone: "neutral",
  },
};

export const RETURN_REASON_OPTIONS: { value: string; label: string }[] = [
  { value: "item_not_received", label: "Item Not Received" },
  { value: "item_damaged", label: "Item Damaged" },
  { value: "item_not_as_described", label: "Not As Described" },
  { value: "wrong_item", label: "Wrong Item Sent" },
  { value: "counterfeit", label: "Suspected Counterfeit" },
  { value: "missing_parts", label: "Missing Parts" },
  { value: "other", label: "Other" },
];
