"use client";

import { useEffect, useRef, useState } from "react";
import {
  SellerKpiCards,
  SellerKpiCardsSkeleton,
} from "@/components/user-management/SellerKpiCards";
import { SellerTable } from "@/components/user-management/SellerTable";
import { SellerDetailPanel } from "@/components/user-management/SellerDetailPanel";
import { useSellers } from "@/hooks/useSellers";
import { SELLER_PAGE_SIZE } from "@/constants/seller";
import type { SellerSort } from "@/types/seller";

export default function SellerPageClient() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SellerSort>("newest");
  const [page, setPage] = useState(1);
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isError } = useSellers(
    search,
    sort,
    page,
    SELLER_PAGE_SIZE,
  );

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handleSortChange = (next: SellerSort) => {
    setSort(next);
    setPage(1);
  };

  useEffect(() => {
    if (selectedSellerId && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedSellerId]);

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
            sort={sort}
            onSortChange={handleSortChange}
            isLoading={isLoading}
            isError={isError}
            onSelectSeller={setSelectedSellerId}
          />
        </div>

        {selectedSellerId && (
          <div ref={panelRef} className="w-full xl:w-[320px] xl:shrink-0">
            <SellerDetailPanel
              sellerId={selectedSellerId}
              onClose={() => setSelectedSellerId(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
