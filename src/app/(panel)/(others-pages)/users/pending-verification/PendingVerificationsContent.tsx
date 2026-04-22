"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useSellerVerifications,
  useApproveSeller,
  useRejectSeller,
} from "@/hooks/useSellerVerifications";
import Breadcrumb from "@/components/ui/breadcrumb/Breadcrumb";
import { SellerVerificationTable } from "@/components/user-management/SellerVerificationTable";
import { SellerVerificationDetailPanel } from "@/components/user-management/SellerVerificationDetailPanel";
import { SellerIdentityModal } from "@/components/user-management/SellerIdentityModal";
import type { DateRangeValue } from "@/constants/sellerVerification";
import type { SellerRegistration } from "@/types/sellerVerification";

export default function PendingVerificationsContent() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dateRange, setDateRange] = useState<DateRangeValue>("all");
  const [selectedItem, setSelectedItem] = useState<SellerRegistration | null>(
    null,
  );
  const [identityUserId, setIdentityUserId] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);

  const debouncedSearch = useDebouncedValue(search, 400);

  const handleDateRangeChange = useCallback((val: DateRangeValue) => {
    setDateRange(val);
    setPage(1);
  }, []);

  // Scroll to panel when an item is selected (mobile)
  useEffect(() => {
    if (selectedItem && panelRef.current) {
      setTimeout(() => {
        panelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  }, [selectedItem]);

  // NEW: useSellerVerifications hook
  const { data, isLoading, isError, isFetching } = useSellerVerifications(
    search,
    dateRange,
    page,
  );

  // NEW: useApproveSeller hook
  const approveMutation = useApproveSeller();

  // NEW: useRejectSeller hook
  const declineMutation = useRejectSeller();

  const handleSelectItem = useCallback(
    (userId: string) => {
      const item = data?.items.find((i) => i.userId === userId) ?? null;
      setSelectedItem(item);
    },
    [data?.items],
  );

  const handleApprove = useCallback(
    (userId: string) => {
      approveMutation.mutate(userId);
      setSelectedItem(null);
      setIdentityUserId(null);
    },
    [approveMutation],
  );

  const handleDecline = useCallback(
    (userId: string, reason: string) => {
      declineMutation.mutate({ userId, reason });
      setSelectedItem(null);
      setIdentityUserId(null);
    },
    [declineMutation],
  );

  const handleViewIdentity = useCallback((userId: string) => {
    setIdentityUserId(userId);
  }, []);

  const handleCloseIdentityModal = useCallback(() => {
    setIdentityUserId(null);
  }, []);

  const handleSearchChange = useCallback((val: string) => {
    setSearch(val);
    setPage(1);
  }, []);

  const handleClosePanel = useCallback(() => setSelectedItem(null), []);

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb */}
      <Breadcrumb
        variant="chevron"
        items={[
          { label: "Dashboard", href: "/" },
          { label: "Users", href: "/users" },
          { label: "Pending Seller Verifications" },
        ]}
      />

      {/* Table + Detail Panel */}
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <SellerVerificationTable
            items={data?.items ?? []}
            total={data?.total ?? 0}
            page={page}
            onPageChange={setPage}
            search={search}
            onSearchChange={handleSearchChange}
            dateRange={dateRange}
            onDateRangeChange={handleDateRangeChange}
            isLoading={isLoading}
            isError={isError}
            isFetching={isFetching}
            onSelectItem={handleSelectItem}
            onViewIdentity={handleViewIdentity}
            onApprove={handleApprove}
            onDecline={handleDecline}
          />
        </div>

        {/* Right Panel */}
        {selectedItem && (
          <div ref={panelRef} className="w-full xl:w-80 xl:shrink-0">
            <SellerVerificationDetailPanel
              item={selectedItem}
              onClose={handleClosePanel}
              onViewIdentity={handleViewIdentity}
            />
          </div>
        )}
      </div>

      {/* Identity Modal */}
      <SellerIdentityModal
        isOpen={identityUserId !== null}
        onClose={handleCloseIdentityModal}
        userId={identityUserId}
        onApprove={handleApprove}
        onDecline={handleDecline}
      />
    </div>
  );
}
