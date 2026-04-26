"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CategoryNode } from "@/types/catalog";

// ── Icons ─────────────────────────────────────────────────────────────────────

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 16 16" fill="none"
      className={`shrink-0 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
    >
      <path d="M6 3.5L10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function FolderIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" className="shrink-0 text-brand-500">
      <path d="M2 6.5A2.5 2.5 0 014.5 4H7l2 2h6.5A2.5 2.5 0 0118 8.5v5A2.5 2.5 0 0115.5 16h-11A2.5 2.5 0 012 13.5v-7z" fill="currentColor" opacity="0.2"/>
      <path d="M2 6.5A2.5 2.5 0 014.5 4H7l2 2h6.5A2.5 2.5 0 0118 8.5v5A2.5 2.5 0 0115.5 16h-11A2.5 2.5 0 012 13.5v-7z" stroke="currentColor" strokeWidth="1.3"/>
    </svg>
  ) : (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" className="shrink-0 text-gray-400">
      <path d="M2 6.5A2.5 2.5 0 014.5 4H7l2 2h6.5A2.5 2.5 0 0118 8.5v5A2.5 2.5 0 0115.5 16h-11A2.5 2.5 0 012 13.5v-7z" stroke="currentColor" strokeWidth="1.3"/>
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className="shrink-0 text-gray-300 dark:text-gray-600">
      <circle cx="8" cy="8" r="2.5" fill="currentColor"/>
    </svg>
  );
}

// ── Constants ─────────────────────────────────────────────────────────────────

const MAX_DEPTH = 10;

// ── Types ─────────────────────────────────────────────────────────────────────

interface CategoryTreeProps {
  nodes:             CategoryNode[];
  selectedId:        string | null;
  onSelect:          (node: CategoryNode) => void;
  defaultExpandIds?: Set<string>;
  /** true saat ada search query aktif — dipakai untuk expand otomatis ancestor */
  isSearchActive?:   boolean;
}

interface CategoryNodeRowProps {
  node:             CategoryNode;
  depth:            number;
  selectedId:       string | null;
  onSelect:         (node: CategoryNode) => void;
  defaultExpandIds: Set<string>;
  isSearchActive:   boolean;
}

// ── Single Node Row (recursive) ───────────────────────────────────────────────

function CategoryNodeRow({
  node,
  depth,
  selectedId,
  onSelect,
  defaultExpandIds,
  isSearchActive,
}: CategoryNodeRowProps) {
  const hasChildren = node.children.length > 0 || node.childCount > 0;
  const isSelected  = selectedId === node._id;

  const [isOpen, setIsOpen] = useState(
    () => defaultExpandIds.has(node._id) || (isSearchActive && !node.isSearchMatch),
  );
  const userToggledRef = useRef(false);

  const handleToggleOpen = useCallback((next: boolean) => {
    userToggledRef.current = true;
    setIsOpen(next);
  }, []);

  useEffect(() => {
    if (userToggledRef.current) return;
    if (defaultExpandIds.has(node._id)) setIsOpen(true);
  }, [defaultExpandIds, node._id]);

  useEffect(() => {
    if (userToggledRef.current) return;
    // Saat search aktif dan node ini adalah ancestor konteks (bukan hasil match),
    // maka harus di-expand agar user bisa melihat hasil search di dalamnya
    if (isSearchActive && !node.isSearchMatch) setIsOpen(true);
  }, [isSearchActive, node.isSearchMatch]);

  // Ancestor konteks (bukan hasil search langsung) — dimunculkan dengan
  // opacity lebih rendah supaya user tahu ini hanya "jalan" ke hasil search.
  const isContextOnly = isSearchActive && !node.isSearchMatch;

  // ── Depth guard (FE-CT-3) ──────────────────────────────────────────────────
  if (depth >= MAX_DEPTH) {
    return (
      <li role="treeitem" aria-selected={false}>
        <div
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-gray-400 dark:text-gray-600"
          style={{ paddingLeft: `${8 + depth * 16}px` }}
        >
          <span className="w-3.5" />
          <LeafIcon />
          <span className="min-w-0 flex-1 truncate italic">⋯ (max depth)</span>
        </div>
      </li>
    );
  }

  // ── Keyboard handler (FE-CT-2) ─────────────────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLLIElement>) => {
    const treeRoot = e.currentTarget.closest('[role="tree"]');
    if (!treeRoot) return;

    // Filter hanya treeitem yang visible (tidak di dalam subtree yang collapsed)
    const visibleItems = Array.from(
      treeRoot.querySelectorAll<HTMLElement>('[role="treeitem"]')
    ).filter((el) => el.offsetParent !== null);

    const currentIndex = visibleItems.indexOf(e.currentTarget);

    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        if (hasChildren && !isOpen) handleToggleOpen(true);
        break;
      case "ArrowLeft":
        e.preventDefault();
        if (isOpen) {
          handleToggleOpen(false);
        } else {
          // Pindah focus ke parent treeitem
          const parentItem = e.currentTarget
            .parentElement   // <ul role="group">
            ?.closest<HTMLElement>('[role="treeitem"]');
          parentItem?.focus();
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        visibleItems[currentIndex + 1]?.focus();
        break;
      case "ArrowUp":
        e.preventDefault();
        visibleItems[currentIndex - 1]?.focus();
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        onSelect(node);
        break;
    }
  };

  // ── Shared color classes ───────────────────────────────────────────────────
  const rowColorClass = isSelected
    ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
    : isContextOnly
      ? "text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:text-gray-600 dark:hover:bg-white/5 dark:hover:text-gray-400"
      : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5";

  const chevronColorClass = isSelected
    ? "text-brand-500"
    : isContextOnly
      ? "text-gray-300 dark:text-gray-600"
      : "text-gray-400 group-hover:text-gray-600";

  const badgeColorClass = isSelected
    ? "bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300"
    : isContextOnly
      ? "bg-gray-50 text-gray-300 dark:bg-gray-800/50 dark:text-gray-600"
      : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";

  return (
    <li
      role="treeitem"
      aria-expanded={hasChildren ? isOpen : undefined}
      aria-selected={isSelected}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1"
    >
      {/* ── Node row ── */}
      <div
        className={`group flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm transition-colors ${rowColorClass} ${
          isSelected ? "font-medium" : ""
        }`}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
      >
        {/* Chevron button — toggle expand/collapse only, tidak trigger onSelect (FE-CT-1) */}
        {hasChildren ? (
          <button
            type="button"
            tabIndex={-1}       // fokus dikelola oleh <li> parent
            aria-hidden="true"  // screen reader sudah dapat info dari aria-expanded di <li>
            onClick={(e) => {
              e.stopPropagation();
              handleToggleOpen(!isOpen);
            }}
            className={`shrink-0 transition-colors ${chevronColorClass}`}
          >
            <ChevronIcon open={isOpen} />
          </button>
        ) : (
          <span className="w-3.5" />
        )}

        {/* Label button — click = onSelect only, tidak toggle expand (FE-CT-1) */}
        <button
          type="button"
          tabIndex={-1}         // fokus dikelola oleh <li> parent
          onClick={() => onSelect(node)}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
        >
          {hasChildren ? <FolderIcon open={isOpen && isSelected} /> : <LeafIcon />}
          <span className={`min-w-0 flex-1 truncate ${isContextOnly ? "opacity-60" : ""}`}>
            {node.name}
          </span>
        </button>

        {/* childCount badge */}
        {node.childCount > 0 && (
          <span className={`ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none ${badgeColorClass}`}>
            {node.childCount}
          </span>
        )}
      </div>

      {/* Children — recursive */}
      {hasChildren && isOpen && node.children.length > 0 && (
        <ul role="group" className="mt-0.5 space-y-0.5">
          {node.children.map((child) => (
            <CategoryNodeRow
              key={child._id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              defaultExpandIds={defaultExpandIds}
              isSearchActive={isSearchActive}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

// ── Main Tree Component ────────────────────────────────────────────────────────

export default function CategoryTree({
  nodes,
  selectedId,
  onSelect,
  defaultExpandIds = new Set(),
  isSearchActive   = false,
}: CategoryTreeProps) {
  if (nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="mb-3 text-gray-300 dark:text-gray-600">
          <path d="M3 7a2 2 0 012-2h3l2 2h9a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" stroke="currentColor" strokeWidth="1.5"/>
        </svg>
        <p className="text-sm text-gray-400">
          {isSearchActive ? "Tidak ada hasil" : "Tidak ada kategori"}
        </p>
      </div>
    );
  }

  return (
    <ul role="tree" aria-label="Kategori" className="space-y-0.5">
      {nodes.map((node) => (
        <CategoryNodeRow
          key={node._id}
          node={node}
          depth={0}
          selectedId={selectedId}
          onSelect={onSelect}
          defaultExpandIds={defaultExpandIds}
          isSearchActive={isSearchActive}
        />
      ))}
    </ul>
  );
}