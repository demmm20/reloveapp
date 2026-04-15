"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  SellerKpiCards,
  SellerKpiCardsSkeleton,
} from "@/components/user-management/SellerKpiCards";
import { SellerTable } from "@/components/user-management/SellerTable";
import { SellerDetailPanel } from "@/components/user-management/SellerDetailPanel";
import { getSellerList } from "@/service/sellerService";
import type { Seller } from "@/types/seller";

const PAGE_SIZE = 10;

export default function SellerPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const debounceRef = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  // Scroll to panel saat seller dipilih (mobile)
  useEffect(() => {
    if (selectedSeller && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedSeller]);

  // Debounce search
  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [search]);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["seller-list", debouncedSearch, page, PAGE_SIZE],
    queryFn: () =>
      getSellerList({
        q: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    staleTime: 30_000,
  });

  // Kalau seller yang dipilih tidak ada di data baru (misal setelah search), reset
  const sellerItems = data?.items ?? [];
  const resolvedSelectedSeller = useMemo(() => {
    if (!selectedSeller || sellerItems.length === 0) return selectedSeller;
    return sellerItems.some((s) => s._id === selectedSeller._id)
      ? selectedSeller
      : null;
  }, [sellerItems, selectedSeller]);

  return (
    <div className="flex flex-col gap-6">
      {/* KPI */}
      {isLoading ? (
        <SellerKpiCardsSkeleton />
      ) : data?.kpis ? (
        <SellerKpiCards kpis={data.kpis} />
      ) : null}

      {/* Table + Detail Panel */}
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <SellerTable
            sellers={data?.items ?? []}
            total={data?.total ?? 0}
            page={page}
            onPageChange={setPage}
            search={search}
            onSearchChange={handleSearchChange}
            isLoading={isLoading}
            isError={isError}
            isFetching={isFetching}
            onSelectSeller={(id) => {
              const seller = data?.items.find((s) => s._id === id) ?? null;
              setSelectedSeller(seller);
            }}
          />
        </div>

        {resolvedSelectedSeller && (
          <div ref={panelRef} className="w-full xl:w-80 xl:shrink-0">
            <SellerDetailPanel
              seller={resolvedSelectedSeller}
              onClose={() => setSelectedSeller(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
