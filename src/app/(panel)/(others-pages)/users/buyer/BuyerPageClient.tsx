"use client";

import { useEffect, useRef, useState } from "react";
import {
  BuyerKpiCards,
  BuyerKpiCardsSkeleton,
} from "@/components/user-management/BuyerKpiCards";
import { BuyerTable } from "@/components/user-management/BuyerTable";
import { BuyerDetailPanel } from "@/components/user-management/BuyerDetailPanel";
import { useBuyers } from "@/hooks/useBuyers";
import { BUYER_PAGE_SIZE } from "@/constants/buyer";
import type { BuyerSort } from "@/types/buyer";

export default function BuyerPageClient() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<BuyerSort>("newest");
  const [page, setPage] = useState(1);
  const [selectedBuyerId, setSelectedBuyerId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isError } = useBuyers(
    search,
    sort,
    page,
    BUYER_PAGE_SIZE,
  );

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handleSortChange = (next: BuyerSort) => {
    setSort(next);
    setPage(1);
  };

  useEffect(() => {
    if (selectedBuyerId && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedBuyerId]);

  return (
    <div className="flex flex-col gap-6">
      {isLoading ? (
        <BuyerKpiCardsSkeleton />
      ) : data?.kpis ? (
        <BuyerKpiCards kpis={data.kpis} />
      ) : null}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <BuyerTable
            buyers={data?.data ?? []}
            paging={data?.paging ?? null}
            page={page}
            onPageChange={setPage}
            search={search}
            onSearchChange={handleSearchChange}
            sort={sort}
            onSortChange={handleSortChange}
            isLoading={isLoading}
            isError={isError}
            onSelectBuyer={setSelectedBuyerId}
          />
        </div>

        {selectedBuyerId && (
          <div ref={panelRef} className="w-full xl:w-[320px] xl:shrink-0">
            <BuyerDetailPanel
              buyerId={selectedBuyerId}
              onClose={() => setSelectedBuyerId(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
