"use client";

import { useEffect, useState } from "react";
import { useBrandRequests } from "@/hooks/useBrandRequests";
import type { BrandRequest, BrandRequestStatus } from "@/types/catalog";
import BrandRequestsTable from "./BrandRequestsTable";
import BrandRequestDetailPanel from "./BrandRequestDetailPanel";
import BrandRequestStats from "./BrandRequestStats";

const PAGE_SIZE = 20;

export default function BrandRequestsContent(): React.ReactElement {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BrandRequestStatus>(
    "pending",
  );
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<BrandRequest | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isPending, isError, error } = useBrandRequests({
    page,
    limit: PAGE_SIZE,
    status: statusFilter === "all" ? undefined : statusFilter,
    search: debouncedSearch || undefined,
  });

  const requests = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = total > 0 ? Math.ceil(total / PAGE_SIZE) : 0;

  return (
    <div className="flex flex-col gap-4">
      <BrandRequestStats />

      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <BrandRequestsTable
            requests={requests}
            total={total}
            page={page}
            pageSize={PAGE_SIZE}
            totalPages={totalPages}
            isPending={isPending}
            isError={isError}
            errorMessage={error?.message ?? null}
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            statusFilter={statusFilter}
            onStatusFilterChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            onPageChange={setPage}
            selectedId={selected?._id ?? null}
            onRowClick={(req) =>
              setSelected((prev) => (prev?._id === req._id ? null : req))
            }
          />
        </div>

        {selected && (
          <div className="w-full xl:w-[360px] xl:shrink-0">
            <BrandRequestDetailPanel
              key={selected._id}
              request={selected}
              onClose={() => setSelected(null)}
              onResolved={() => setSelected(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
