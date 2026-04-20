// src/service/mocks/orderMocks.ts
// Mock data untuk Epic RA-41 Order Management
// Hanya digunakan saat USE_MOCK = true di orderService.ts

import type {
  AdminOrderDetail,
  AdminOrderListItem,
  MonthlyChartDataPoint,
  OrderIssueListItem,
  OrderIssuesResponse,
  OrderListResponse,
  OrderOverviewResponse,
} from "@/types/order/order";

// ============================================
// Helper untuk generate date
// ============================================

const now = new Date();
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);

// ============================================
// MOCK_OVERVIEW (RA-42)
// ============================================

const generateMonthlyData = (baseValue: number, variance: number): MonthlyChartDataPoint[] => {
  return Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    count: Math.round(baseValue + Math.sin(i) * variance + Math.random() * 100),
  }));
};

export const MOCK_OVERVIEW: OrderOverviewResponse = {
  thisWeek: {
    value: 4214,
    delta: 20.5,
  },
  thisMonth: {
    value: 251,
    delta: -3.2, // Contoh delta negatif
  },
  completed: {
    value: 12003,
    delta: 15.8,
  },
  chartData: {
    current: [
      { month: 1, count: 820 },
      { month: 2, count: 650 },
      { month: 3, count: 910 },
      { month: 4, count: 760 },
      { month: 5, count: 1020 },
      { month: 6, count: 870 },
      { month: 7, count: 950 },
      { month: 8, count: 810 },
      { month: 9, count: 720 },
      { month: 10, count: 860 },
      { month: 11, count: 930 },
      { month: 12, count: 980 },
    ],
    previous: [
      { month: 1, count: 600 },
      { month: 2, count: 520 },
      { month: 3, count: 700 },
      { month: 4, count: 610 },
      { month: 5, count: 810 },
      { month: 6, count: 680 },
      { month: 7, count: 750 },
      { month: 8, count: 620 },
      { month: 9, count: 560 },
      { month: 10, count: 670 },
      { month: 11, count: 720 },
      { month: 12, count: 780 },
    ],
  },
};

// ============================================
// MOCK_ORDER_LIST (RA-43)
// ============================================

export const MOCK_ORDER_LIST_ITEMS: AdminOrderListItem[] = [
  {
    _id: "ord_001",
    orderNumber: "REL260410ABC123XY",
    buyer: {
      userId: "buyer_001",
      name: "nanana",
      avatar: undefined,
    },
    seller: {
      sellerId: "seller_001",
      name: "kakekjeremy",
      avatar: undefined,
    },
    items: [
      {
        name: "Jam Tangan Pria Rare Vintage Seiko 5 Automatic",
        image: "https://picsum.photos/seed/prod1/100/100",
        quantity: 1,
      },
    ],
    pricing: {
      orderTotal: 1250000,
    },
    payment: {
      method: "BCA Virtual Account",
      category: "VIRTUAL_ACCOUNT",
      paymentNumber: "PAY260410001",
    },
    status: "shipped",
    createdAt: daysAgo(2),
  },
  {
    _id: "ord_002",
    orderNumber: "REL260409DEF456WX",
    buyer: {
      userId: "buyer_002",
      name: "jessicaw",
      avatar: undefined,
    },
    seller: {
      sellerId: "seller_002",
      name: "vintageluxury",
      avatar: undefined,
    },
    items: [
      {
        name: "Tas Coach Tabby Shoulder Bag Original",
        image: "https://picsum.photos/seed/prod2/100/100",
        quantity: 1,
      },
    ],
    pricing: {
      orderTotal: 3500000,
    },
    payment: {
      method: "QRIS",
      category: "QRIS",
      paymentNumber: "PAY260409002",
    },
    status: "pending",
    createdAt: daysAgo(1),
  },
  {
    _id: "ord_003",
    orderNumber: "REL260408GHI789YZ",
    buyer: {
      userId: "buyer_003",
      name: "aliyahd",
      avatar: undefined,
    },
    seller: {
      sellerId: "seller_003",
      name: "prelovedcorner",
      avatar: undefined,
    },
    items: [
      {
        name: "Sepatu Nike Air Jordan 1 Retro High",
        image: "https://picsum.photos/seed/prod3/100/100",
        quantity: 1,
      },
    ],
    pricing: {
      orderTotal: 2800000,
    },
    payment: {
      method: "DANA",
      category: "E_WALLET",
      paymentNumber: "PAY260408003",
    },
    status: "completed",
    createdAt: daysAgo(5),
  },
  {
    _id: "ord_004",
    orderNumber: "REL260407JKL012AB",
    buyer: {
      userId: "buyer_004",
      name: "budisantoso",
      avatar: undefined,
    },
    seller: {
      sellerId: "seller_004",
      name: "hobbyshop",
      avatar: undefined,
    },
    items: [
      {
        name: "Kamera Fujifilm X100V Silver Limited",
        image: "https://picsum.photos/seed/prod4/100/100",
        quantity: 1,
      },
    ],
    pricing: {
      orderTotal: 18500000,
    },
    payment: {
      method: "BCA Virtual Account",
      category: "VIRTUAL_ACCOUNT",
      paymentNumber: "PAY260407004",
    },
    status: "paid",
    createdAt: daysAgo(3),
  },
  {
    _id: "ord_005",
    orderNumber: "REL260406MNO345CD",
    buyer: {
      userId: "buyer_005",
      name: "ratna_dewi",
      avatar: undefined,
    },
    seller: {
      sellerId: "seller_005",
      name: "luxurybags_id",
      avatar: undefined,
    },
    items: [
      {
        name: "Hermes Scarf Carré 90 Silk",
        image: "https://picsum.photos/seed/prod5/100/100",
        quantity: 1,
      },
    ],
    pricing: {
      orderTotal: 6500000,
    },
    payment: {
      method: "Mandiri Virtual Account",
      category: "VIRTUAL_ACCOUNT",
      paymentNumber: "PAY260406005",
    },
    status: "cancelled",
    createdAt: daysAgo(7),
  },
  {
    _id: "ord_006",
    orderNumber: "REL260405PQR678EF",
    buyer: {
      userId: "buyer_006",
      name: "andrew_chen",
      avatar: undefined,
    },
    seller: {
      sellerId: "seller_006",
      name: "watchcollector",
      avatar: undefined,
    },
    items: [
      {
        name: "Rolex Submariner Date 16610",
        image: "https://picsum.photos/seed/prod6/100/100",
        quantity: 1,
      },
    ],
    pricing: {
      orderTotal: 145000000,
    },
    payment: {
      method: "BCA Virtual Account",
      category: "VIRTUAL_ACCOUNT",
      paymentNumber: "PAY260405006",
    },
    status: "on_delivery",
    createdAt: daysAgo(4),
  },
  {
    _id: "ord_007",
    orderNumber: "REL260404STU901GH",
    buyer: {
      userId: "buyer_007",
      name: "melissa_wong",
      avatar: undefined,
    },
    seller: {
      sellerId: "seller_007",
      name: "designerthrift",
      avatar: undefined,
    },
    items: [
      {
        name: "Gucci GG Marmont Belt Bag",
        image: "https://picsum.photos/seed/prod7/100/100",
        quantity: 1,
      },
    ],
    pricing: {
      orderTotal: 8900000,
    },
    payment: {
      method: "QRIS",
      category: "QRIS",
      paymentNumber: "PAY260404007",
    },
    status: "fully_refunded",
    createdAt: daysAgo(10),
  },
];

export const MOCK_ORDER_LIST: OrderListResponse = {
  data: MOCK_ORDER_LIST_ITEMS,
  pagination: {
    page: 1,
    limit: 20,
    total: 7,
    hasNext: false,
  },
};

// ============================================
// MOCK_ORDER_DETAIL (RA-44)
// ============================================

export const MOCK_ORDER_DETAIL: AdminOrderDetail = {
  _id: "ord_001",
  orderNumber: "358808695440005",
  checkoutSessionId: "session_uuid_mock_001",
  status: "on_delivery",
  statusHistory: [
    {
      status: "pending",
      changedAt: daysAgo(5),
      changedBy: "system",
    },
    {
      status: "paid",
      changedAt: daysAgo(4),
      changedBy: "payment_gateway",
    },
    {
      status: "preparing",
      changedAt: daysAgo(3),
      changedBy: "seller_001",
    },
    {
      status: "shipped",
      changedAt: daysAgo(2),
      changedBy: "seller_001",
      notes: "Pesanan dalam transit di DC Cakung",
    },
    {
      status: "on_delivery",
      changedAt: daysAgo(1),
      changedBy: "system",
    },
  ],

  // Order Details column
  items: [
    {
      productId: "prod_001",
      name: "Jam Tangan Pria Rare Vintage Seiko 5 Automatic SNXS79",
      image: "https://picsum.photos/seed/prod1/200/200",
      quantity: 1,
      unitPrice: 1250000,
      subtotal: 1250000,
    },
  ],
  payment: {
    method: "BCA Virtual Account",
    category: "VIRTUAL_ACCOUNT",
    paymentNumber: "PAY260410001",
    vaNumber: "8725123456789012",
    totalAmount: 1275000,
  },
  pricing: {
    itemsSubtotal: 1250000,
    shippingGross: 25000,
    shippingEffective: 25000,
    gatewayFee: 0,
    orderTotal: 1275000,
    sellerSubtotalDiscount: 0,
    platformSubtotalDiscount: 0,
    shippingDiscount: 0,
  },
  shipping: {
    courier: "JNE",
    service: "REG",
    estimatedDelivery: "1-2 hari",
    trackingNumber: "JNE1234567890",
    trackingUrl: "https://www.jne.co.id/tracking",
  },

  // Users Details column
  buyer: {
    userId: "buyer_001",
    name: "nanana",
    username: "nanana_official",
    email: "nanana@email.com",
    avatar: undefined,
  },
  seller: {
    sellerId: "seller_001",
    name: "kakekjeremy",
    isCrownSeller: true,
    email: "kakekjeremy@store.com",
    avatar: undefined,
    address: {
      fullName: "Kakek Jeremy Store",
      phoneNumber: "081234567890",
      address: "Jl. Sudirman No. 123",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12190",
      country: "Indonesia",
    },
  },
  shippingAddress: {
    fullName: "nanana",
    phoneNumber: "081298765432",
    address: "Jl. Gatot Subroto No. 456, Apartemen XYZ Tower A Lantai 12",
    city: "Jakarta Pusat",
    province: "DKI Jakarta",
    postalCode: "10270",
    country: "Indonesia",
  },

  // Timestamps
  createdAt: daysAgo(5),
  paidAt: daysAgo(4),
  preparingAt: daysAgo(3),
  shippedAt: daysAgo(2),
  deliveredAt: undefined,
  completedAt: undefined,

  internalNotes: "Customer requested expedited shipping if possible.",
};

// ============================================
// MOCK_ORDER_ISSUES (RA-45)
// ============================================

export const MOCK_ORDER_ISSUES_ITEMS: OrderIssueListItem[] = [
  {
    _id: "ord_007",
    orderNumber: "REL260404STU901GH",
    requestDate: hoursAgo(5),
    cancelledBy: "buyer",
    cancellationReason: "Barang tidak sesuai deskripsi, ada cacat di bagian dalam",
    status: "under_review",
    totalRefund: 8900000,
    requiresAction: true,
  },
  {
    _id: "ord_008",
    orderNumber: "REL260403VWX234IJ",
    requestDate: hoursAgo(12),
    cancelledBy: "seller",
    cancellationReason: "Stok barang habis, tidak dapat dipenuhi",
    status: "refund_requested",
    totalRefund: 450000,
    requiresAction: false,
  },
  {
    _id: "ord_009",
    orderNumber: "REL260402YZA567KL",
    requestDate: daysAgo(1),
    cancelledBy: "buyer",
    cancellationReason: "Berubah pikiran, ingin membatalkan pesanan",
    status: "refund_approved",
    totalRefund: 1250000,
    requiresAction: false,
  },
  {
    _id: "ord_010",
    orderNumber: "REL260401BCD890MN",
    requestDate: daysAgo(2),
    cancelledBy: "buyer",
    cancellationReason: "Pengiriman terlalu lama, sudah lewat estimasi",
    status: "refund_rejected",
    totalRefund: 750000,
    requiresAction: false,
  },
  {
    _id: "ord_011",
    orderNumber: "REL260331EFG123OP",
    requestDate: daysAgo(3),
    cancelledBy: "seller",
    cancellationReason: "Alamat pembeli tidak valid, tidak bisa dikirim",
    status: "fully_refunded",
    totalRefund: 3200000,
    requiresAction: false,
  },
  {
    _id: "ord_012",
    orderNumber: "REL260330HIJ456QR",
    requestDate: hoursAgo(8),
    cancelledBy: "buyer",
    cancellationReason: "Menerima barang rusak saat pengiriman",
    status: "under_review",
    totalRefund: 5600000,
    requiresAction: true,
  },
  {
    _id: "ord_013",
    orderNumber: "REL260329KLM789ST",
    requestDate: daysAgo(4),
    cancelledBy: "buyer",
    cancellationReason: "Barang tidak sesuai dengan foto",
    status: "appeal_requested",
    totalRefund: 2100000,
    requiresAction: false,
  },
  {
    _id: "ord_014",
    orderNumber: "REL260328NOP012UV",
    requestDate: daysAgo(5),
    cancelledBy: "seller",
    cancellationReason: "Kesalahan harga listing",
    status: "partially_refunded",
    totalRefund: 1500000,
    requiresAction: false,
  },
];

export const MOCK_ORDER_ISSUES: OrderIssuesResponse = {
  data: MOCK_ORDER_ISSUES_ITEMS,
  pagination: {
    page: 1,
    limit: 20,
    total: 8,
    hasNext: false,
  },
};