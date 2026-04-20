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
  OrderStatus,
} from "@/types/order/order";

// ============================================
// Helper untuk generate date
// ============================================

const now = new Date();
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);

// ============================================
// Helper generate random order
// ============================================

const buyers = ["nanana", "jessicaw", "aliyahd", "budisantoso", "ratna_dewi", "andrew_chen", "melissa_wong", "david_lee", "sarah_kim", "michael_tan", "linda_wijaya", "budi_santoso", "citra_indah", "eko_prasetyo", "fitri_handayani"];
const sellers = ["kakekjeremy", "vintageluxury", "prelovedcorner", "hobbyshop", "luxurybags_id", "watchcollector", "designerthrift", "bagstation", "shoeheaven", "gadgetmart", "fashionhub", "luxe_vintage", "premium_thrift", "style_corner", "branded_spot"];
const products = [
  { name: "Jam Tangan Pria Rare Vintage", brand: "Seiko" },
  { name: "Tas Coach Tabby Shoulder Bag Original", brand: "Coach" },
  { name: "Sepatu Nike Air Jordan 1 Retro High", brand: "Nike" },
  { name: "Kamera Fujifilm X100V Silver Limited", brand: "Fujifilm" },
  { name: "Hermes Scarf Carré 90 Silk", brand: "Hermes" },
  { name: "Rolex Submariner Date 16610", brand: "Rolex" },
  { name: "Gucci GG Marmont Belt Bag", brand: "Gucci" },
  { name: "Adidas Yeezy Boost 350 V2", brand: "Adidas" },
  { name: "iPhone 14 Pro Max 256GB", brand: "Apple" },
  { name: "Dyson Supersonic Hair Dryer", brand: "Dyson" },
  { name: "Louis Vuitton Neverfull MM", brand: "Louis Vuitton" },
  { name: "Chanel Classic Flap Bag", brand: "Chanel" },
  { name: "MacBook Pro 14 M3", brand: "Apple" },
  { name: "Sony PlayStation 5", brand: "Sony" },
  { name: "Bose QuietComfort Headphones", brand: "Bose" },
];

const statuses: OrderStatus[] = [
  "pending", "paid", "preparing", "shipped", "on_delivery",
  "delivered", "completed", "cancelled", "fully_refunded", "partially_refunded"
];

const paymentMethods = ["BCA Virtual Account", "QRIS", "DANA", "Mandiri Virtual Account", "BNI Virtual Account", "GoPay"];
const paymentCategories = ["VIRTUAL_ACCOUNT", "QRIS", "E_WALLET", "VIRTUAL_ACCOUNT", "VIRTUAL_ACCOUNT", "E_WALLET"];

const generateMockOrder = (id: number): AdminOrderListItem => {
  const product = products[id % products.length];
  const status = statuses[id % statuses.length];
  
  return {
    _id: `ord_${String(id).padStart(3, '0')}`,
    orderNumber: `REL${String(260410 + (id % 30)).slice(0, 6)}${String.fromCharCode(65 + (id % 26))}${String.fromCharCode(65 + ((id * 3) % 26))}${String(id).padStart(3, '0')}`,
    buyer: {
      userId: `buyer_${String(id).padStart(3, '0')}`,
      name: buyers[id % buyers.length],
      avatar: undefined,
    },
    seller: {
      sellerId: `seller_${String(id).padStart(3, '0')}`,
      name: sellers[id % sellers.length],
      avatar: undefined,
    },
    items: [{
      name: `${product.name} - ${product.brand}`,
      image: "",
      quantity: 1,
    }],
    pricing: {
      orderTotal: [1250000, 3500000, 2800000, 18500000, 6500000, 145000000, 8900000, 4200000, 15000000, 5800000, 22000000, 7500000, 25000000, 8000000, 3500000][id % 15],
    },
    payment: {
      method: paymentMethods[id % paymentMethods.length],
      category: paymentCategories[id % paymentCategories.length] as AdminOrderListItem["payment"]["category"],
      paymentNumber: `PAY${String(260410 + id)}${String(id).padStart(3, '0')}`,
    },
    status: status,
    createdAt: daysAgo(id % 30),
  };
};

// ============================================
// MOCK_OVERVIEW (RA-42)
// ============================================

export const MOCK_OVERVIEW: OrderOverviewResponse = {
  thisWeek: {
    value: 4214,
    delta: 20.5,
  },
  thisMonth: {
    value: 251,
    delta: -3.2,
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
// MOCK_ORDER_LIST (RA-43) - 25 items
// ============================================

export const MOCK_ORDER_LIST_ITEMS: AdminOrderListItem[] = Array.from({ length: 25 }, (_, i) => generateMockOrder(i + 1));

export const MOCK_ORDER_LIST: OrderListResponse = {
  data: MOCK_ORDER_LIST_ITEMS,
  pagination: {
    page: 1,
    limit: 20,
    total: 25,
    hasNext: true,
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
    { status: "pending", changedAt: daysAgo(5), changedBy: "system" },
    { status: "paid", changedAt: daysAgo(4), changedBy: "payment_gateway" },
    { status: "preparing", changedAt: daysAgo(3), changedBy: "seller_001" },
    { status: "shipped", changedAt: daysAgo(2), changedBy: "seller_001", notes: "Pesanan dalam transit di DC Cakung" },
    { status: "on_delivery", changedAt: daysAgo(1), changedBy: "system" },
  ],
  items: [
    {
      productId: "prod_001",
      name: "Jam Tangan Pria Rare Vintage Seiko 5 Automatic SNXS79",
      image: "",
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
  createdAt: daysAgo(5),
  paidAt: daysAgo(4),
  preparingAt: daysAgo(3),
  shippedAt: daysAgo(2),
  internalNotes: "Customer requested expedited shipping if possible.",
};

// ============================================
// MOCK_ORDER_ISSUES (RA-45)
// ============================================

export const MOCK_ORDER_ISSUES_ITEMS: OrderIssueListItem[] = [
  { _id: "ord_007", orderNumber: "REL260404STU901GH", requestDate: hoursAgo(5), cancelledBy: "buyer", cancellationReason: "Barang tidak sesuai deskripsi, ada cacat di bagian dalam", status: "under_review", totalRefund: 8900000, requiresAction: true },
  { _id: "ord_008", orderNumber: "REL260403VWX234IJ", requestDate: hoursAgo(12), cancelledBy: "seller", cancellationReason: "Stok barang habis, tidak dapat dipenuhi", status: "refund_requested", totalRefund: 450000, requiresAction: false },
  { _id: "ord_009", orderNumber: "REL260402YZA567KL", requestDate: daysAgo(1), cancelledBy: "buyer", cancellationReason: "Berubah pikiran, ingin membatalkan pesanan", status: "refund_approved", totalRefund: 1250000, requiresAction: false },
  { _id: "ord_010", orderNumber: "REL260401BCD890MN", requestDate: daysAgo(2), cancelledBy: "buyer", cancellationReason: "Pengiriman terlalu lama, sudah lewat estimasi", status: "refund_rejected", totalRefund: 750000, requiresAction: false },
  { _id: "ord_011", orderNumber: "REL260331EFG123OP", requestDate: daysAgo(3), cancelledBy: "seller", cancellationReason: "Alamat pembeli tidak valid, tidak bisa dikirim", status: "fully_refunded", totalRefund: 3200000, requiresAction: false },
  { _id: "ord_012", orderNumber: "REL260330HIJ456QR", requestDate: hoursAgo(8), cancelledBy: "buyer", cancellationReason: "Menerima barang rusak saat pengiriman", status: "under_review", totalRefund: 5600000, requiresAction: true },
  { _id: "ord_013", orderNumber: "REL260329KLM789ST", requestDate: daysAgo(4), cancelledBy: "buyer", cancellationReason: "Barang tidak sesuai dengan foto", status: "appeal_requested", totalRefund: 2100000, requiresAction: false },
  { _id: "ord_014", orderNumber: "REL260328NOP012UV", requestDate: daysAgo(5), cancelledBy: "seller", cancellationReason: "Kesalahan harga listing", status: "partially_refunded", totalRefund: 1500000, requiresAction: false },
  { _id: "ord_015", orderNumber: "REL260327ADMIN789WX", requestDate: hoursAgo(3), cancelledBy: "admin", cancellationReason: "Fraud detection - suspicious transaction", status: "under_review", totalRefund: 12500000, requiresAction: true },
];

export const MOCK_ORDER_ISSUES: OrderIssuesResponse = {
  data: MOCK_ORDER_ISSUES_ITEMS,
  pagination: { page: 1, limit: 20, total: 9, hasNext: false },
};