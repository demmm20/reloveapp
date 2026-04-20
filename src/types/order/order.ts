// src/types/order.ts
// Canonical types untuk Epic RA-41 Order Management
// JANGAN re-define types ini di tempat lain

export type OrderStatus =
  | "pending"
  | "paid"
  | "preparing"
  | "awaiting_pickup"
  | "shipped"
  | "on_delivery"
  | "delivered"
  | "completed"
  | "reviewed"
  | "cancelled"
  | "refund_requested"
  | "refund_approved"
  | "refund_rejected"
  | "appeal_requested"
  | "under_review"
  | "partially_refunded"
  | "fully_refunded"
  | "return_awaiting_pickup"
  | "return_shipped"
  | "return_on_delivery"
  | "return_delivered";

export type PaymentCategory = "VIRTUAL_ACCOUNT" | "E_WALLET" | "QRIS" | "BANK_TRANSFER";
export type PaymentGateway = "ESPAY" | "DANA" | "XENDIT";

// ============================================
// Overview Types (RA-42)
// ============================================

export interface OrderOverviewStats {
  thisWeek: {
    value: number;
    delta: number; // percentage vs previous week
  };
  thisMonth: {
    value: number;
    delta: number; // percentage vs previous month
  };
  completed: {
    value: number;
    delta: number; // percentage vs previous month completed
  };
}

export interface MonthlyChartDataPoint {
  month: number; // 1-12
  count: number;
}

export interface OrderOverviewResponse extends OrderOverviewStats {
  chartData: {
    current: MonthlyChartDataPoint[];
    previous: MonthlyChartDataPoint[];
  };
}

// ============================================
// List Types (RA-43)
// ============================================

export interface OrderListFilters {
  page?: number;
  limit?: number;
  search?: string;
  paymentStatus?: "paid" | "pending" | "expired";
  orderStatus?: OrderStatus;
  dateFrom?: string; // ISO date string
  dateTo?: string; // ISO date string
}

export interface AdminOrderListItem {
  _id: string;
  orderNumber: string;
  buyer: {
    userId: string;
    name: string;
    avatar?: string;
  };
  seller: {
    sellerId: string;
    name: string;
    avatar?: string;
  };
  items: Array<{
    name: string;
    image: string;
    quantity: number;
  }>;
  pricing: {
    orderTotal: number;
  };
  payment: {
    method: string;
    category: string;
    paymentNumber?: string;
  };
  status: OrderStatus;
  createdAt: Date | string;
}

export interface OrderListResponse {
  data: AdminOrderListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
  };
}

// ============================================
// Detail Types (RA-44)
// ============================================

export interface AddressSnapshot {
  fullName: string;
  phoneNumber: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  changedAt: Date | string;
  changedBy?: string;
  notes?: string;
}

export interface AdminOrderDetail {
  _id: string;
  orderNumber: string;
  checkoutSessionId: string;
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];

  // Order Details column
  items: Array<{
    productId: string;
    name: string;
    image: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  payment: {
    method: string;
    category: PaymentCategory;
    paymentNumber?: string;
    vaNumber?: string;
    totalAmount?: number;
  };
  pricing: {
    itemsSubtotal: number;
    shippingGross: number;
    shippingEffective: number;
    gatewayFee: number;
    orderTotal: number;
    sellerSubtotalDiscount: number;
    platformSubtotalDiscount: number;
    shippingDiscount: number;
  };
  shipping: {
    courier: string;
    service: string;
    estimatedDelivery?: string;
    trackingNumber?: string;
    trackingUrl?: string;
  };

  // Users Details column
  buyer: {
    userId: string;
    name: string;
    avatar?: string;
    username?: string;
    email?: string;
  };
  seller: {
    sellerId: string;
    name: string;
    avatar?: string;
    isCrownSeller: boolean;
    email?: string;
    address?: AddressSnapshot;
  };
  shippingAddress: AddressSnapshot;

  // Timestamps
  createdAt: Date | string;
  paidAt?: Date | string;
  preparingAt?: Date | string;
  awaitingPickupAt?: Date | string;
  shippedAt?: Date | string;
  deliveredAt?: Date | string;
  completedAt?: Date | string;

  // Optional fields
  cancellation?: {
    cancelledBy: "buyer" | "seller" | "admin";
    reason: string;
    cancelledAt: Date | string;
    notes?: string;
  };
  refund?: {
    reason: string;
    description?: string;
    refundAmount: number;
  };
  internalNotes?: string;
}

// ============================================
// Action Types (RA-49)
// ============================================

export interface ApproveOrderPayload {
  notes?: string;
}

export interface DeclineOrderPayload {
  notes?: string;
  reason: string;
}

export interface AdminOrderActionResponse {
  _id: string;
  orderNumber: string;
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  message?: string;
}

// ============================================
// Issues Page Types (RA-45)
// ============================================

export type IssueOrderStatus =
  | "refund_requested"
  | "refund_approved"
  | "refund_rejected"
  | "fully_refunded"
  | "partially_refunded"
  | "under_review"
  | "appeal_requested";

export interface OrderIssuesFilters {
  page?: number;
  limit?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface OrderIssueListItem {
  _id: string;
  orderNumber: string;
  requestDate: Date | string;
  cancelledBy: "buyer" | "seller" | "admin";
  cancellationReason: string;
  status: IssueOrderStatus;
  totalRefund: number;
  requiresAction: boolean;
}

export interface OrderIssuesResponse {
  data: OrderIssueListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
  };
}