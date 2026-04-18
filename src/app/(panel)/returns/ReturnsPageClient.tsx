"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/button/Button";
import Select from "@/components/form/Select";
import { useReturnQueue } from "@/features/returns/hooks/useReturns";
import ReturnTable from "@/features/returns/components/ReturnTable";
import {
  RETURN_STATUS_FILTER_OPTIONS,
  RETURN_STATUS_META,
  RETURN_REASON_OPTIONS,
} from "@/features/returns/constants";
import {
  ReturnStatus,
  type ReturnQueueQuery,
  type ReturnStatusValue,
} from "@/features/returns/types";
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

const BADGE_CLASS: Record<string, string> = {
  warning:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400",
  success:
    "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
  error: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  primary:
    "bg-brand-100 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400",
  light: "bg-gray-100 text-gray-600 dark:bg-white/[0.05] dark:text-gray-400",
  dark: "bg-gray-800 text-white dark:bg-white/[0.08] dark:text-gray-200",
};

const ALL_STATUSES = Object.values(ReturnStatus) as ReturnStatusValue[];

function AllStatusesTable() {
  return (
    <div>
      <h2 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
        All Return Statuses
      </h2>
      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/[0.05]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 dark:border-white/[0.05] dark:bg-white/[0.03]">
              <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                Status value
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                Label
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                Description
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {ALL_STATUSES.map((s) => {
              const meta = RETURN_STATUS_META[s];
              return (
                <tr
                  key={s}
                  className="bg-white dark:bg-white/[0.01]"
                >
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">
                    {s}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASS[meta.color] ?? BADGE_CLASS.light}`}
                    >
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {meta.description}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AllReturnsTable() {
  const [filters, setFilters] = useState<ReturnQueueQuery>({ limit: 20 });
  const [search, setSearch] = useState("");
  const [cursorStack, setCursorStack] = useState<(string | null)[]>([null]);

  const debouncedSearch = useDebouncedValue(search, 300);

  const query = useMemo<ReturnQueueQuery>(
    () => ({
      ...filters,
      allStatuses: true,
      search: debouncedSearch.trim() || undefined,
      cursor: cursorStack[cursorStack.length - 1] || undefined,
    }),
    [filters, debouncedSearch, cursorStack],
  );

  const { data, isLoading, isFetching } = useReturnQueue(query);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">
          All Returns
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
                setFilters({ limit: 20 });
                setSearch("");
                setCursorStack([null]);
              }}
            >
              Reset
            </Button>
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

export default function ReturnsPageClient() {
  const [filters, setFilters] = useState<ReturnQueueQuery>({ limit: 20 });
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
    <div className="space-y-8">
      {/* ── Active queue ── */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">
            Return Queue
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
                setFilters((f) => ({
                  ...f,
                  reason: v || undefined,
                }));
                setCursorStack([null]);
              }}
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilters({ limit: 20 });
                  setSearch("");
                  setCursorStack([null]);
                }}
              >
                Reset
              </Button>
              <Button size="sm" onClick={() => refetch()}>
                Refresh
              </Button>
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

      {/* ── All returns ── */}
      <div className="border-t border-gray-200 pt-8 dark:border-white/[0.05]">
        <AllReturnsTable />
      </div>

      {/* ── All statuses reference ── */}
      <div className="border-t border-gray-200 pt-8 dark:border-white/[0.05]">
        <AllStatusesTable />
      </div>
    </div>
  );
}
