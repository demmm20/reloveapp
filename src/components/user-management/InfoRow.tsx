// src/components/user-management/InfoRow.tsx
import type { ReactNode } from "react";

interface InfoRowProps {
  label: string;
  value: ReactNode;
}

export const InfoRow = ({ label, value }: InfoRowProps) => (
  <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-0 dark:border-gray-800">
    <span className="shrink-0 text-sm text-gray-500 dark:text-gray-400">
      {label}
    </span>
    <span className="break-all text-right text-sm font-medium text-gray-800 dark:text-white/90">
      {value ?? "—"}
    </span>
  </div>
);
