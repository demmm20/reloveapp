"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/button/Button";
import Select from "@/components/form/Select";
import { useReturnQueue } from "../hooks/useReturns";
import ReturnTable from "./ReturnTable";
import {
  RETURN_STATUS_FILTER_OPTIONS,
  RETURN_STATUS_META,
  RETURN_REASON_OPTIONS,
} from "../constants";
import type { ReturnQueueQuery, ReturnStatusValue } from "../types";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const STATUS_OPTIONS = [
  { value: "", label: "Actionable queue (default)" },
  ...RETURN_STATUS_FILTER_OPTIONS.map((s) => ({
    value: s,
    label: RETURN_STATUS_META[s].label,
  })),
];

const REASON_OPTIONS = [
  { value: "", label: "All reasons" },
  ...RETURN_REASON_OPTIONS,
];

interface Props {
  title: string;
  defaultQuery?: Partial<ReturnQueueQuery>;
  showRefresh?: boolean;
}

export default function ReturnQueuePanel({
  title,
  defaultQuery,
  showRefresh = false,
}: Props): React.ReactElement {
  const [filters, setFilters] = useState<ReturnQueueQuery>({
    limit: 20,
    ...defaultQuery,
  });
  const [search, setSearch] = useState("");
  const [cursorStack, setCursorStack] = useState<(string | null)[]>([null]);

  const debouncedSearch = useDebouncedValue(search, 300);

  const query = useMemo<ReturnQueueQuery>(
    () => ({
      ...filters,
      search: debouncedSearch.trim() || undefined,
      cursor: cursorStack[cursorStack.length - 1] || undefined,
    }),
    [filters, debouncedSearch, cursorStack],
  );

  const { data, isLoading, isFetching, refetch } = useReturnQueue(query);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h2>
      </div>

      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-5 dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div>
            <input
              type="text"
              placeholder="Search return #, order #, buyer, seller…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCursorStack([null]);
              }}
              className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
            />
          </div>
          <Select
            options={STATUS_OPTIONS}
            defaultValue={filters.status ?? ""}
            placeholder="Status"
            onChange={(v) => {
              setFilters((f) => ({
                ...f,
                status: (v || undefined) as ReturnStatusValue | undefined,
              }));
              setCursorStack([null]);
            }}
          />
          <Select
            options={REASON_OPTIONS}
            defaultValue={filters.reason ?? ""}
            placeholder="Reason"
            onChange={(v) => {
              setFilters((f) => ({ ...f, reason: v || undefined }));
              setCursorStack([null]);
            }}
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFilters({ limit: 20, ...defaultQuery });
                setSearch("");
                setCursorStack([null]);
              }}
            >
              Reset
            </Button>
            {showRefresh && (
              <Button size="sm" onClick={() => refetch()}>
                Refresh
              </Button>
            )}
          </div>
        </div>
      </div>

      <ReturnTable
        items={data?.items ?? []}
        isLoading={isLoading || isFetching}
      />

      <div className="mt-4 flex items-center justify-between">
        <p className="text-theme-xs text-gray-500">
          {data?.items.length ?? 0} returns on this page
          {data?.hasMore ? " · more available" : ""}
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={cursorStack.length <= 1}
            onClick={() => setCursorStack((s) => s.slice(0, -1))}
          >
            Prev
          </Button>
          <Button
            size="sm"
            disabled={!data?.hasMore}
            onClick={() =>
              setCursorStack((s) => [...s, data?.nextCursor ?? null])
            }
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
