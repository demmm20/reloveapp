"use client";

import { useBrandRequestStats } from "@/hooks/useBrandRequests";

const CARDS = [
  {
    key: "total" as const,
    label: "Total",
    accent:
      "bg-gray-50 text-gray-700 dark:bg-gray-800/40 dark:text-gray-200",
  },
  {
    key: "pending" as const,
    label: "Pending",
    accent:
      "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400",
  },
  {
    key: "approved" as const,
    label: "Approved",
    accent:
      "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400",
  },
  {
    key: "rejected" as const,
    label: "Rejected",
    accent:
      "bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-400",
  },
];

export default function BrandRequestStats(): React.ReactElement {
  const { data, isPending, isError } = useBrandRequestStats();

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {CARDS.map((c) => {
        const value =
          isPending || isError || !data ? "—" : data[c.key]?.toString() ?? "0";
        return (
          <div
            key={c.key}
            className={`rounded-xl border border-gray-200 px-4 py-3 dark:border-gray-800 ${c.accent}`}
          >
            <p className="text-xs font-medium uppercase tracking-wide opacity-80">
              {c.label}
            </p>
            <p className="mt-1 text-xl font-semibold">{value}</p>
          </div>
        );
      })}
    </div>
  );
}
