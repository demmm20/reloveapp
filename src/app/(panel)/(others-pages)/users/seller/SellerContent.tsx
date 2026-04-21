"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  SellerKpiCards,
  SellerKpiCardsSkeleton,
} from "@/components/user-management/SellerKpiCards";
import { SellerTable } from "@/components/user-management/SellerTable";
import { SellerDetailPanel } from "@/components/user-management/SellerDetailPanel";
import { useSellers } from "@/hooks/useSellers";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { SELLER_PAGE_SIZE } from "@/constants/seller";
import type { Seller } from "@/types/seller";

export default function SellerContent() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const debouncedSearch = useDebouncedValue(search, 400);
  const { data, isLoading, isError, isFetching } = useSellers(debouncedSearch, page, SELLER_PAGE_SIZE);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  useEffect(() => {
    if (selectedSeller && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedSeller]);

  const sellerItems = data?.items ?? [];
  const resolvedSelectedSeller = useMemo(() => {
    if (!selectedSeller || sellerItems.length === 0) return selectedSeller;
    return sellerItems.some((s) => s._id === selectedSeller._id)
      ? selectedSeller
      : null;
  }, [sellerItems, selectedSeller]);

  return (
    <div className="flex flex-col gap-6">
      {isLoading ? (
        <SellerKpiCardsSkeleton />
      ) : data?.kpis ? (
        <SellerKpiCards kpis={data.kpis} />
      ) : null}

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