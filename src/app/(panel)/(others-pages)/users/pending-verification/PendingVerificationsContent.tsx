"use client";

// NEW: orchestrator page untuk Pending Seller Verifications (RA-25)
import { useEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Breadcrumb from "@/components/ui/breadcrumb/Breadcrumb";
import { SellerVerificationTable } from "@/components/user-management/SellerVerificationTable";
import { SellerVerificationDetailPanel } from "@/components/user-management/SellerVerificationDetailPanel";
import {
  getSellerRegistrationList,
  approveSellerRegistration,
  rejectSellerRegistration,
} from "@/service/sellerVerificationService";
import {
  SELLER_VERIFICATION_PAGE_SIZE,
  DATE_RANGE_OPTIONS,
} from "@/constants/sellerVerification";
import type { DateRangeValue } from "@/constants/sellerVerification";
import type { SellerRegistration } from "@/types/sellerVerification";
// NEW: RA-26
import { SellerIdentityModal } from "@/components/user-management/SellerIdentityModal";
import { useModal } from "@/hooks/useModal";

export default function PendingVerificationsContent() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dateRange, setDateRange] = useState<DateRangeValue>("all");
  const [selectedItem, setSelectedItem] = useState<SellerRegistration | null>(
    null,
  );

  // NEW: RA-26 — state untuk identity modal
  const [identityUserId, setIdentityUserId] = useState<string | null>(null);
  const identityModal = useModal();

  const debounceRef = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Debounce search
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

  // Scroll ke panel saat item dipilih (mobile)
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

  const queryKey = [
    "seller-verification-list",
    debouncedSearch,
    dateRange,
    page,
    SELLER_VERIFICATION_PAGE_SIZE,
  ];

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

  // NEW: approve mutation
  const approveMutation = useMutation({
    mutationFn: (userId: string) => approveSellerRegistration(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-verification-list"] });
      setSelectedItem(null);
    },
  });

  // NEW: reject/decline mutation
  const declineMutation = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
      rejectSellerRegistration(userId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-verification-list"] });
      setSelectedItem(null);
    },
  });

  const handleSelectItem = (userId: string) => {
    const item = data?.items.find((i) => i.userId === userId) ?? null;
    setSelectedItem(item);
  };

  const handleViewIdentity = (userId: string) => {
    // NEW: RA-26 — buka identity modal
    setIdentityUserId(userId);
    identityModal.openModal();
    if (process.env.NODE_ENV !== "production") {
      console.log("[DEBUG] View Identity:", userId);
    }
  };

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
            onSearchChange={(val) => {
              setSearch(val);
            }}
            dateRange={dateRange}
            onDateRangeChange={(val) => {
              setDateRange(val);
              setPage(1);
            }}
            isLoading={isLoading}
            isError={isError}
            isFetching={isFetching}
            onSelectItem={handleSelectItem}
            onViewIdentity={handleViewIdentity}
            onApprove={(userId) => approveMutation.mutate(userId)}
            onDecline={(userId, reason) =>
              declineMutation.mutate({ userId, reason })
            }
          />
        </div>

        {/* Right Panel */}
        {selectedItem && (
          <div ref={panelRef} className="w-full xl:w-80 xl:shrink-0">
            <SellerVerificationDetailPanel
              item={selectedItem}
              onClose={() => setSelectedItem(null)}
              onViewIdentity={handleViewIdentity}
              // onApprove dan onDecline dihapus
            />
          </div>
        )}
      </div>

      {/* NEW: RA-26 — Identity Modal */}
      <SellerIdentityModal
        isOpen={identityModal.isOpen}
        onClose={() => {
          identityModal.closeModal();
          setIdentityUserId(null);
        }}
        userId={identityUserId}
        onApprove={(userId) => approveMutation.mutate(userId)}
        onDecline={(userId, reason) =>
          declineMutation.mutate({ userId, reason })
        }
      />
    </div>
  );
}
