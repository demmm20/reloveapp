"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronDown,
  Download,
  RotateCw,
  MessageCircle,
} from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Dropdown } from "@/components/ui/dropdown/Dropdown";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import PaginationWithText from "@/components/ui/pagination/PaginationWithText";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { useOrdersList } from "@/hooks/useOrders";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { OrderStatus, OrderListFilters, AdminOrderListItem } from "@/types/order/order";

const ARCHIVED_STATUSES: OrderStatus[] = [
  "completed",
  "reviewed",
  "cancelled",
  "fully_refunded",
  "partially_refunded",
];

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Menunggu Pembayaran",
  paid: "Dibayar",
  preparing: "Dikemas",
  awaiting_pickup: "Menunggu Pickup",
  shipped: "Dikirim",
  on_delivery: "Dalam Pengiriman",
  delivered: "Terkirim",
  completed: "Selesai",
  reviewed: "Selesai",
  cancelled: "Dibatalkan",
  refund_requested: "Refund Request",
  refund_approved: "Refund Approved",
  refund_rejected: "Refund Ditolak",
  appeal_requested: "Appeal",
  under_review: "Under Review",
  partially_refunded: "Partial Refund",
  fully_refunded: "Full Refund",
  return_awaiting_pickup: "Return Pickup",
  return_shipped: "Return Shipped",
  return_on_delivery: "Return Delivery",
  return_delivered: "Return Delivered",
};

const DATE_RANGE_OPTIONS = [
  { label: "Last 7 days", value: "7days" },
  { label: "Last 30 days", value: "30days" },
  { label: "This month", value: "thisMonth" },
  { label: "Custom", value: "custom" },
];

const PAYMENT_STATUS_OPTIONS = [
  { label: "All", value: "" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Expired", value: "expired" },
];

const ORDER_STATUS_OPTIONS: { label: string; value: OrderStatus | "" }[] = [
  { label: "All", value: "" },
  ...Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({
    label,
    value: value as OrderStatus,
  })),
];

const formatRupiah = (value: number): string => {
  return `Rp${value.toLocaleString("id-ID")}`;
};

const getStatusBadge = (status: OrderStatus) => {
  const isArchived = ARCHIVED_STATUSES.includes(status);
  return {
    label: isArchived ? "Archived" : "Active",
    color: isArchived ? ("light" as const) : ("success" as const),
  };
};

const getPaymentBadge = (status: OrderStatus) => {
  if (["fully_refunded", "partially_refunded"].includes(status)) {
    return { label: "Refund", color: "info" as const };
  }
  if (status === "pending") {
    return { label: "Unpaid", color: "error" as const };
  }
  return { label: "Paid", color: "success" as const };
};

const ProductCell = ({ item }: { item: AdminOrderListItem["items"][0] }) => {
  const nameParts = item.name.split(" - ");
  const productName = nameParts[0] || item.name;
  const brandName = nameParts[1] || "Brand name";

  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 shrink-0 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
        <MessageCircle size={16} className="text-gray-400" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-white/90 truncate">
          {productName}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {brandName}
        </p>
      </div>
    </div>
  );
};

const OrderListSkeleton = () => (
  <div className="w-full space-y-4">
    <div className="flex items-center justify-between">
      <h1 className="text-2xl font-semibold dark:text-white">Orders List</h1>
      <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg w-32 animate-pulse" />
    </div>
    <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3 p-5">
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  </div>
);

const ErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <div className="w-full h-full flex flex-col items-center justify-center min-h-[400px]">
    <div className="text-center space-y-4">
      <p className="text-gray-600 dark:text-gray-400">
        Failed to load orders
      </p>
      <Button
        variant="outline"
        size="sm"
        startIcon={<RotateCw size={16} />}
        onClick={onRetry}
      >
        Try Again
      </Button>
    </div>
  </div>
);

const EmptyState = () => (
  <div className="w-full h-full flex flex-col items-center justify-center min-h-[200px]">
    <div className="text-center space-y-4">
      <p className="text-gray-600 dark:text-gray-400">
        No orders found
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-500">
        Try adjusting your filters
      </p>
    </div>
  </div>
);

export default function OrdersListContent() {
  const router = useRouter();
  const [filters, setFilters] = useState<OrderListFilters>({
    page: 1,
    limit: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState("7days");
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [customDateFrom, setCustomDateFrom] = useState("");
  const [customDateTo, setCustomDateTo] = useState("");
  const [isPaymentDropdownOpen, setIsPaymentDropdownOpen] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const effectiveFilters = useMemo(() => {
    const f: OrderListFilters = { ...filters, search: debouncedSearch || undefined };
    if (showCustomDate) {
      if (customDateFrom) f.dateFrom = customDateFrom;
      if (customDateTo) f.dateTo = customDateTo;
    }
    return f;
  }, [filters, debouncedSearch, showCustomDate, customDateFrom, customDateTo]);

  const { data, isPending, isError, refetch } = useOrdersList(effectiveFilters);

  const handleDateRangeSelect = (value: string) => {
    setSelectedDateRange(value);
    setIsDateDropdownOpen(false);
    if (value === "custom") {
      setShowCustomDate(true);
    } else {
      setShowCustomDate(false);
      setCustomDateFrom("");
      setCustomDateTo("");
      const today = new Date();
      let dateFrom = "";
      if (value === "7days") {
        const d = new Date(today);
        d.setDate(today.getDate() - 7);
        dateFrom = d.toISOString().split("T")[0];
      } else if (value === "30days") {
        const d = new Date(today);
        d.setDate(today.getDate() - 30);
        dateFrom = d.toISOString().split("T")[0];
      } else if (value === "thisMonth") {
        const d = new Date(today.getFullYear(), today.getMonth(), 1);
        dateFrom = d.toISOString().split("T")[0];
      }
      setFilters((prev) => ({ ...prev, page: 1, dateFrom, dateTo: "" }));
    }
  };

  const handlePaymentStatusSelect = (value: string) => {
    setIsPaymentDropdownOpen(false);
    setFilters((prev) => ({
      ...prev,
      page: 1,
      paymentStatus: value as OrderListFilters["paymentStatus"],
    }));
  };

  const handleOrderStatusSelect = (value: string) => {
    setIsStatusDropdownOpen(false);
    setFilters((prev) => ({
      ...prev,
      page: 1,
      orderStatus: (value as OrderStatus) || undefined,
    }));
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const handleViewOrder = (orderId: string) => {
    alert(`Open order detail modal for: ${orderId}`);
  };

  const handleExport = () => {
    alert("Export feature coming soon");
  };

  if (isPending) {
    return <OrderListSkeleton />;
  }

  if (isError) {
    return <ErrorState onRetry={refetch} />;
  }

  const orders = data?.data || [];
  const pagination = data?.pagination;

  return (
    <section className="w-full h-full space-y-2">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold my-4 dark:text-white">
          Orders List
        </h1>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
              className="dropdown-toggle flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700"
            >
              {DATE_RANGE_OPTIONS.find((o) => o.value === selectedDateRange)?.label || "Last 7 days"}
              <ChevronDown size={16} />
            </button>
            <Dropdown
              isOpen={isDateDropdownOpen}
              onClose={() => setIsDateDropdownOpen(false)}
              className="min-w-40"
            >
              {DATE_RANGE_OPTIONS.map((option) => (
                <DropdownItem
                  key={option.value}
                  onClick={() => handleDateRangeSelect(option.value)}
                >
                  {option.label}
                </DropdownItem>
              ))}
            </Dropdown>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="search"
              placeholder="Search..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {showCustomDate && (
        <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
          <span className="text-sm text-gray-600 dark:text-gray-400">From:</span>
          <input
            type="date"
            value={customDateFrom}
            onChange={(e) => setCustomDateFrom(e.target.value)}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          />
          <span className="text-sm text-gray-600 dark:text-gray-400">To:</span>
          <input
            type="date"
            value={customDateTo}
            onChange={(e) => setCustomDateTo(e.target.value)}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          />
        </div>
      )}

      <div className="mt-4">
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3 overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="w-full">
              <TableHeader className="border-b border-gray-200 dark:border-gray-700">
                <TableRow>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Product Name
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Order ID
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Seller
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Buyer
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <div className="relative">
                      <button
                        onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                        className="dropdown-toggle flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300"
                      >
                        Status
                        <ChevronDown size={14} />
                      </button>
                      <Dropdown
                        isOpen={isStatusDropdownOpen}
                        onClose={() => setIsStatusDropdownOpen(false)}
                        className="min-w-[200px]"
                      >
                        {ORDER_STATUS_OPTIONS.map((option) => (
                          <DropdownItem
                            key={option.value}
                            onClick={() => handleOrderStatusSelect(option.value)}
                          >
                            {option.label}
                          </DropdownItem>
                        ))}
                      </Dropdown>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Total Amount
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <div className="relative">
                      <button
                        onClick={() => setIsPaymentDropdownOpen(!isPaymentDropdownOpen)}
                        className="dropdown-toggle flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300"
                      >
                        Payment Status
                        <ChevronDown size={14} />
                      </button>
                      <Dropdown
                        isOpen={isPaymentDropdownOpen}
                        onClose={() => setIsPaymentDropdownOpen(false)}
                        className="min-w-[150px]"
                      >
                        {PAYMENT_STATUS_OPTIONS.map((option) => (
                          <DropdownItem
                            key={option.value}
                            onClick={() => handlePaymentStatusSelect(option.value)}
                          >
                            {option.label}
                          </DropdownItem>
                        ))}
                      </Dropdown>
                    </div>
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Order Status
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-12 text-center">
                      <EmptyState />
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const statusBadge = getStatusBadge(order.status);
                    const paymentBadge = getPaymentBadge(order.status);
                    const firstItem = order.items[0];

                    return (
                      <TableRow
                        key={order._id}
                        className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                      >
                        <TableCell className="px-5 py-4">
                          <div onClick={() => handleViewOrder(order._id)} className="cursor-pointer">
                            {firstItem && <ProductCell item={firstItem} />}
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div onClick={() => handleViewOrder(order._id)} className="cursor-pointer flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-800 dark:text-white/90">
                              {order.orderNumber}
                            </span>
                            <MessageCircle size={16} className="text-gray-400" />
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div onClick={() => handleViewOrder(order._id)} className="cursor-pointer">
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              {order.seller.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div onClick={() => handleViewOrder(order._id)} className="cursor-pointer">
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              {order.buyer.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div onClick={() => handleViewOrder(order._id)} className="cursor-pointer">
                            <Badge color={statusBadge.color}>
                              {statusBadge.label}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div onClick={() => handleViewOrder(order._id)} className="cursor-pointer">
                            <span className="text-sm font-medium text-gray-800 dark:text-white/90">
                              {formatRupiah(order.pricing.orderTotal)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div onClick={() => handleViewOrder(order._id)} className="cursor-pointer">
                            <Badge color={paymentBadge.color}>
                              {paymentBadge.label}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div onClick={() => handleViewOrder(order._id)} className="cursor-pointer">
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              {ORDER_STATUS_LABELS[order.status]}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewOrder(order._id);
                            }}
                            className="text-brand-500 hover:text-brand-600 font-medium text-sm"
                          >
                            VIEW
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {pagination && orders.length > 0 && (
        <div className="mt-4 flex justify-end">
          <PaginationWithText
            totalPages={Math.ceil((pagination.total || 0) / (filters.limit || 10))}
            initialPage={filters.page || 1}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </section>
  );
}