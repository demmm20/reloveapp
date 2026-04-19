"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Breadcrumb from "@/components/ui/breadcrumb/Breadcrumb";
import { SellerVerificationTable } from "@/components/user-management/SellerVerificationTable";
import { SellerVerificationDetailPanel } from "@/components/user-management/SellerVerificationDetailPanel";
import { SellerIdentityModal } from "@/components/user-management/SellerIdentityModal";
import {
  getSellerRegistrationList,
  approveSellerRegistration,
  rejectSellerRegistration,
} from "@/service/sellerVerificationService";
import {
  SELLER_VERIFICATION_PAGE_SIZE,
  getSellerVerificationListQueryKey,
} from "@/constants/sellerVerification";
import type { DateRangeValue } from "@/constants/sellerVerification";
import type { SellerRegistration } from "@/types/sellerVerification";

export default function PendingVerificationsContent() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dateRange, setDateRange] = useState<DateRangeValue>("all");
  const [selectedItem, setSelectedItem] = useState<SellerRegistration | null>(null);
  const [identityUserId, setIdentityUserId] = useState<string | null>(null);

  const debounceRef = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Debounce search input before triggering fetch
  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [search]);

  // Scroll to panel when an item is selected (mobile)
  useEffect(() => {
    if (selectedItem && panelRef.current) {
      setTimeout(() => {
        panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [selectedItem]);

  const queryKey = getSellerVerificationListQueryKey(debouncedSearch, dateRange, page);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey,
    queryFn: () =>
      getSellerRegistrationList({
        q: debouncedSearch || undefined,
        dateRange,
        page,
        limit: SELLER_VERIFICATION_PAGE_SIZE,
      }),
    staleTime: 30_000,
  });

  const approveMutation = useMutation({
    mutationFn: (userId: string) => approveSellerRegistration(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getSellerVerificationListQueryKey() });
      setSelectedItem(null);
      setIdentityUserId(null);
    },
  });

  const declineMutation = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
      rejectSellerRegistration(userId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getSellerVerificationListQueryKey() });
      setSelectedItem(null);
      setIdentityUserId(null);
    },
  });

  const handleSelectItem = useCallback(
    (userId: string) => {
      const item = data?.items.find((i) => i.userId === userId) ?? null;
      setSelectedItem(item);
    },
    [data?.items],
  );

  const handleApprove = useCallback(
    (userId: string) => approveMutation.mutate(userId),
    [approveMutation],
  );

  const handleDecline = useCallback(
    (userId: string, reason: string) => declineMutation.mutate({ userId, reason }),
    [declineMutation],
  );

  const handleViewIdentity = useCallback((userId: string) => {
    setIdentityUserId(userId);
  }, []);

  const handleCloseIdentityModal = useCallback(() => {
    setIdentityUserId(null);
  }, []);

  const handleSearchChange = useCallback((val: string) => setSearch(val), []);

  const handleDateRangeChange = useCallback((val: DateRangeValue) => {
    setDateRange(val);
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
            onDecline={handleViewIdentity}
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
