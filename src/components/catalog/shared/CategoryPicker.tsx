"use client";

import { useEffect, useMemo, useState } from "react";
import type { CategoryFlat } from "@/types/catalog";

interface CategoryPickerProps {
  categories: CategoryFlat[];
  selected: string[];
  onChange: (next: string[]) => void;
  isLoading?: boolean;
  /** When provided, matching categories get a small "requested" badge. */
  requestedIds?: string[];
  /** Search input placeholder. */
  placeholder?: string;
  /** Max height of the scrollable list. Default `max-h-56`. */
  maxHeightClass?: string;
  /** Disable input + actions. */
  disabled?: boolean;
}

export default function CategoryPicker({
  categories,
  selected,
  onChange,
  isLoading,
  requestedIds = [],
  placeholder = "Cari kategori...",
  maxHeightClass = "max-h-56",
  disabled,
}: CategoryPickerProps): React.ReactElement {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 200);
    return () => clearTimeout(t);
  }, [search]);

  const requestedSet = useMemo(() => new Set(requestedIds), [requestedIds]);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return categories;
    return categories.filter((c) => {
      const haystack = `${c.name} ${c.path ?? ""} ${c.slug ?? ""}`.toLowerCase();
      return haystack.includes(debouncedSearch);
    });
  }, [categories, debouncedSearch]);

  const toggle = (id: string) => {
    onChange(
      selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id],
    );
  };

  const visibleSelectedCount = filtered.filter((c) => selected.includes(c._id)).length;
  const allVisibleSelected =
    filtered.length > 0 && visibleSelectedCount === filtered.length;

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleIds = new Set(filtered.map((c) => c._id));
      onChange(selected.filter((id) => !visibleIds.has(id)));
    } else {
      const merged = new Set([...selected, ...filtered.map((c) => c._id)]);
      onChange([...merged]);
    }
  };

  const clearAll = () => onChange([]);

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <span
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        >
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M3.042 9.374C3.042 5.877 5.877 3.042 9.375 3.042c3.498 0 6.333 2.835 6.333 6.332 0 3.497-2.835 6.332-6.333 6.332-3.498 0-6.333-2.835-6.333-6.332zm6.333-7.832C5.049 1.542 1.542 5.048 1.542 9.374c0 4.325 3.507 7.832 7.833 7.832 1.892 0 3.628-.671 4.982-1.788l2.82 2.82a.75.75 0 001.06-1.06l-2.817-2.818A7.795 7.795 0 0017.208 9.374c0-4.326-3.507-7.832-7.833-7.832z"
              fill="currentColor"
            />
          </svg>
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
          aria-label="Cari kategori"
          disabled={disabled || isLoading}
          className="h-9 w-full rounded-lg border border-gray-200 bg-white py-2 pl-8 pr-8 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 3l10 10M13 3L3 13"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>
          {selected.length} dipilih
          {debouncedSearch ? ` · ${filtered.length} hasil` : ""}
        </span>
        <div className="flex items-center gap-2">
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={toggleSelectAllVisible}
              disabled={disabled}
              className="text-brand-600 hover:underline disabled:cursor-not-allowed disabled:opacity-60 dark:text-brand-400"
            >
              {allVisibleSelected
                ? debouncedSearch
                  ? "Unselect visible"
                  : "Unselect all"
                : debouncedSearch
                  ? "Select visible"
                  : "Select all"}
            </button>
          )}
          {selected.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              disabled={disabled}
              className="text-gray-500 hover:text-error-500 disabled:cursor-not-allowed disabled:opacity-60 dark:text-gray-400"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div
        className={`${maxHeightClass} space-y-1 overflow-y-auto rounded-lg border border-gray-200 p-2 dark:border-gray-700`}
      >
        {isLoading ? (
          <p className="px-2 py-3 text-center text-xs text-gray-400">
            Memuat kategori...
          </p>
        ) : filtered.length === 0 ? (
          <p className="px-2 py-3 text-center text-xs text-gray-400">
            {debouncedSearch ? "Tidak ditemukan" : "Tidak ada kategori"}
          </p>
        ) : (
          filtered.map((cat) => {
            const checked = selected.includes(cat._id);
            const isRequested = requestedSet.has(cat._id);
            return (
              <label
                key={cat._id}
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-gray-50 dark:hover:bg-white/5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(cat._id)}
                  disabled={disabled}
                  className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="flex-1 truncate text-gray-700 dark:text-gray-300">
                  {cat.path ?? cat.name}
                </span>
                {isRequested && (
                  <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
                    requested
                  </span>
                )}
              </label>
            );
          })
        )}
      </div>
    </div>
  );
}
