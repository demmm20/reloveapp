import type { Metadata } from "next";
import BuyerPageClient from "./BuyerPageClient";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BuyerKpiCards,
  BuyerKpiCardsSkeleton,
} from "@/components/user-management/BuyerKpiCards";
import { BuyerTable } from "@/components/user-management/BuyerTable";
import { BuyerDetailPanel } from "@/components/user-management/BuyerDetailPanel"; // NEW
import { getBuyerList } from "@/service/buyerService";

const PAGE_SIZE = 10;

export default function BuyerPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedBuyerId, setSelectedBuyerId] = useState<string | null>(null); // NEW
  const debounceRef = useRef<number | null>(null);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selectedBuyerId && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedBuyerId]);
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
    queryKey: ["buyer-list", debouncedSearch, page, PAGE_SIZE],
    queryFn: () =>
      getBuyerList({
        q: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    staleTime: 30_000,
  });

  return (
    <div className="flex flex-col gap-6">
      {/* KPI — full width selalu */}
      {isLoading ? (
        <BuyerKpiCardsSkeleton />
      ) : data?.kpis ? (
        <BuyerKpiCards kpis={data.kpis} />
      ) : null}

      {/* Tabel + Panel — flex row */}
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start ">
        <div className="flex-1 min-w-0">
          <BuyerTable
            buyers={data?.data ?? []}
            paging={data?.paging ?? null}
            page={page}
            onPageChange={setPage}
            search={search}
            onSearchChange={handleSearchChange}
            isLoading={isLoading}
            isError={isError}
            isFetching={isFetching}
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
