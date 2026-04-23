"use client";

import type { ReactNode } from "react";

export type SortDirection = "asc" | "desc" | null;

interface SortableHeaderProps {
  label: ReactNode;
  direction: SortDirection;
  onToggle: () => void;
  ariaLabel?: string;
}

export const SortableHeader = ({
  label,
  direction,
  onToggle,
  ariaLabel,
}: SortableHeaderProps) => {
  // aria-sort goes on the <th>, not on the interactive <button> (aria-sort
  // is only valid on role="columnheader"/"rowheader"). The parent <th>
  // sets aria-sort; this button just announces its own purpose.
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={ariaLabel ?? (typeof label === "string" ? label : undefined)}
      className="group inline-flex items-center gap-1.5 text-left text-xs font-medium text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:text-gray-400 dark:hover:text-gray-200"
    >
      <span>{label}</span>
      <SortIcon direction={direction} />
    </button>
  );
};

const SortIcon = ({ direction }: { direction: SortDirection }) => {
  const upActive = direction === "asc";
  const downActive = direction === "desc";

  return (
    <span className="flex flex-col">
      <svg
        width="8"
        height="5"
        viewBox="0 0 8 5"
        fill="none"
        aria-hidden="true"
        className={
          upActive
            ? "text-brand-500 dark:text-brand-400"
            : "text-gray-300 group-hover:text-gray-400 dark:text-gray-600 dark:group-hover:text-gray-500"
        }
      >
        <path d="M4 0L8 5H0L4 0Z" fill="currentColor" />
      </svg>
      <svg
        width="8"
        height="5"
        viewBox="0 0 8 5"
        fill="none"
        aria-hidden="true"
        className={
          downActive
            ? "text-brand-500 dark:text-brand-400"
            : "text-gray-300 group-hover:text-gray-400 dark:text-gray-600 dark:group-hover:text-gray-500"
        }
      >
        <path d="M4 5L0 0H8L4 5Z" fill="currentColor" />
      </svg>
    </span>
  );
};
