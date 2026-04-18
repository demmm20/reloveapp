export const ReturnStatus = {
  PENDING_ADMIN_REVIEW: "pending_admin_review",
  NEEDS_REVISION: "needs_revision",
  FORWARDED_TO_SELLER: "forwarded_to_seller",
  SELLER_APPROVED: "seller_approved",
  SELLER_REJECTED: "seller_rejected",
  UNDER_ADMIN_REVIEW: "under_admin_review",
  NEEDS_SELLER_REVISION: "needs_seller_revision",
  RETURN_SHIPPING_PENDING: "return_shipping_pending",
  RETURN_AWAITING_PICKUP: "return_awaiting_pickup",
  RETURN_SHIPPED: "return_shipped",
  RETURN_ON_DELIVERY: "return_on_delivery",
  RETURN_DELIVERED: "return_delivered",
  RETURN_VERIFIED: "return_verified",
  RETURN_DISPUTED: "return_disputed",
  AWAITING_BUYER_DISPUTE_RESPONSE: "awaiting_buyer_dispute_response",
  BUYER_ACCEPTED_DISPUTE: "buyer_accepted_dispute",
  REFUND_PROCESSING: "refund_processing",
  PARTIALLY_REFUNDED: "partially_refunded",
  FULLY_REFUNDED: "fully_refunded",
  REJECTED: "rejected",
  CLOSED_BUYER_FAULT: "closed_buyer_fault",
} as const;

export type ReturnStatusValue =
  (typeof ReturnStatus)[keyof typeof ReturnStatus];

export const TERMINAL_RETURN_STATUSES: ReturnStatusValue[] = [
  ReturnStatus.PARTIALLY_REFUNDED,
  ReturnStatus.FULLY_REFUNDED,
  ReturnStatus.REJECTED,
  ReturnStatus.CLOSED_BUYER_FAULT,
];

export type FaultParty = "buyer" | "seller" | null;
export type ActorRole = "buyer" | "seller" | "admin" | "system";

export interface ReturnPartyRef {
  userId?: string;
  sellerId?: string;
  name: string;
  avatar?: string | null;
}

export interface ReturnOrderRef {
  orderId: string;
  orderNumber: string;
}

export interface ReturnItem {
  productId: string;
  name: string;
  image?: string | null;
  originalQuantity: number;
  returnQuantity: number;
  approvedQuantity: number | null;
  unitPrice: number;
  unitNetAmount: number;
}

export interface ReturnClaim {
  reason: string;
  description: string;
  photos: string[];
  videos: string[];
}

export interface RefundSummary {
  itemsRefund: number;
  shippingRefund: number;
  gatewayFeeRefund: number;
  totalRefund: number;
  sellerPenalty?: number;
  currency?: string;
  type?: "full" | "partial";
}

export interface ReturnTimelineEntry {
  status: ReturnStatusValue;
  timestamp: string;
  actor?: string;
  actorRole: ActorRole;
  notes?: string | null;
  message?: string;
}

export interface ReturnEvidenceEntry {
  timestamp: string;
  actor?: string;
  actorRole: ActorRole;
  context: string;
  revisionNumber?: number;
  description?: string;
  photos: string[];
  videos: string[];
}

export interface AddressSnapshot {
  recipientName?: string;
  fullAddress?: string;
  city?: string;
  postalCode?: string;
}

export interface ShipmentSnapshot {
  courier?: string;
  service?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
}

export interface ReturnShipping {
  shippingId: string | null;
  shipment: ShipmentSnapshot | null;
  buyerAddress: AddressSnapshot | null;
  sellerAddress?: AddressSnapshot | null;
  weightInfo: unknown | null;
}

export interface AdminReviewMeta {
  faultParty: FaultParty;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface SellerResponseMeta {
  action: string;
  reason: string | null;
  respondedAt: string;
}

export interface SellerDisputeMeta {
  disputedAt: string;
  reason: string;
  faultParty: FaultParty;
}

export interface ReturnRequest {
  _id: string;
  returnNumber: string;
  status: ReturnStatusValue;
  order: ReturnOrderRef;
  buyer: ReturnPartyRef;
  seller: ReturnPartyRef;
  items: ReturnItem[];
  claim: ReturnClaim;
  refundDestination?: unknown;
  refundSummary?: RefundSummary;
  revisionCount: number;
  lastRevisionAt: string | null;
  createdAt: string;
  updatedAt: string;
  shipping: ReturnShipping;
  adminReview?: AdminReviewMeta;
  sellerResponse?: SellerResponseMeta;
  sellerDispute?: SellerDisputeMeta;
  evidenceHistory: ReturnEvidenceEntry[];
  timeline: ReturnTimelineEntry[];
}

export interface ReturnQueueResponse {
  items: ReturnRequest[];
  hasMore: boolean;
  nextCursor: string | null;
}

export interface ReturnQueueQuery {
  status?: ReturnStatusValue;
  search?: string;
  reason?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  cursor?: string;
  allStatuses?: boolean;
}

export interface AdminReturnActionPayload {
  message: string;
  notes?: string;
}

export interface BookReturnShippingPayload {
  courier: string;
  service: string;
}

export interface AdminApprovedItemPayload {
  productId: string;
  approvedQuantity: number;
}

export interface AdminSetApprovedItemsPayload {
  items: AdminApprovedItemPayload[];
  message?: string;
  notes?: string;
}

export interface ShippingRateOption {
  courier: string;
  service: string;
  description?: string;
  etd?: string;
  price: number;
}
