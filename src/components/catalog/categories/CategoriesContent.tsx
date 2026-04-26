"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useCategories } from "@/hooks/useCategories";
import type { CategoryNode } from "@/types/catalog";
import CategoryTree from "@/components/catalog/categories/CategoryTree";
import CategoryDetailPanel from "@/components/catalog/categories/CategoryDetailPanel";
import AddCategoryForm from "@/components/catalog/categories/AddCategoryForm";

export default function CategoriesContent(): React.ReactElement {
  const hook = useCategories();
  const { tree, categories, allCategories, isLoading, error, search, setSearch } = hook;

  const [searchInput, setSearchInput] = useState(search);
  const [selectedNode, setSelectedNode] = useState<CategoryNode | null>(null);
  const [addChildTarget, setAddChildTarget] = useState<CategoryNode | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(t);
  }, [searchInput, setSearch]);

  // Sync selectedNode setelah refresh (nama/slug/childCount mungkin berubah)

  const displayedNode = useMemo((): CategoryNode | null => {
    if (!selectedNode) return null;
    const updated = allCategories.find((c) => c._id === selectedNode._id);
    if (!updated) return selectedNode;
    // Merge flat data ke selectedNode — pertahankan children + isSearchMatch dari tree
    return { ...selectedNode, ...updated, children: selectedNode.children };
  }, [selectedNode, allCategories]);

  const defaultExpandIds = useMemo(() => {
    if (!selectedNode) return new Set<string>();
    return new Set(selectedNode.ancestors.map((a) => a._id));
  }, [selectedNode]);

  const handleSelectNode = (node: CategoryNode) => {
    setSelectedNode((prev) => (prev?._id === node._id ? null : node));
    setAddChildTarget(null);
  };

  const handleDeleted = () => {
    setSelectedNode(null);
    setAddChildTarget(null);
  };

  const handleAddChild = (parentNode: CategoryNode) => {
    setAddChildTarget(parentNode);
  };

  const handleSelectById = useCallback(
    (id: string) => {
      const found = allCategories.find((c) => c._id === id);
      if (!found) return;
      setSelectedNode({ ...found, children: [], isSearchMatch: true });
      setAddChildTarget(null);
    },
    [allCategories],
  );

  return (
    // Categories punya layout 3-panel khusus (tree + detail + form) —
    // beda dengan Buyers/Sellers yang cuma 2-panel.
    // Tetap konsisten: flex-col mobile, flex-row xl.
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start">

      {/* ── Panel Kiri: Category Tree ── */}
      <div className="flex w-full shrink-0 flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] xl:w-64">

        {/* Header */}
        <div className="border-b border-gray-100 px-4 py-4 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Categories List
          </h3>
        </div>

        {/* Search */}
        <div className="border-b border-gray-100 px-3 py-2.5 dark:border-gray-800">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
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
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search..."
              aria-label="Cari kategori"
              className="h-9 w-full rounded-lg border border-gray-300 bg-transparent py-2 pl-8 pr-8 text-sm placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                aria-label="Clear search"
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
        </div>

        {/* Tree */}
        <div className="max-h-80 overflow-y-auto px-2 py-2 xl:max-h-none xl:flex-1">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <svg
                className="h-5 w-5 animate-spin text-brand-500"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
            </div>
          )}
          {!isLoading && error && (
            <p className="px-2 py-4 text-center text-xs text-error-500">
              {error}
            </p>
          )}
          {!isLoading && !error && (
            <CategoryTree
              nodes={tree}
              selectedId={selectedNode?._id ?? null}
              onSelect={handleSelectNode}
              defaultExpandIds={defaultExpandIds}
              isSearchActive={search.trim().length > 0 || searchInput.trim().length > 0}
            />
          )}
        </div>
      </div>

      {/* ── Panel Tengah: Category Detail ── */}
      <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">

        {/* Header dengan breadcrumb */}
        <div className="border-b border-gray-100 px-6 py-4 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Category
          </h3>
          {displayedNode && (
            <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-gray-400">
              {displayedNode.ancestors.map((a, i) => (
                <span key={a._id} className="flex items-center gap-1">
                  {i > 0 && <span>›</span>}
                  <button
                    onClick={() => handleSelectById(a._id)}
                    className="hover:text-brand-500 hover:underline transition-colors"
                  >
                    {a.name}
                  </button>
                </span>
              ))}
              {displayedNode.ancestors.length > 0 && (
                <span className="text-brand-400">›</span>
              )}
              <span className="font-semibold text-brand-600 dark:text-brand-400">
                {displayedNode.name}
              </span>
            </p>
          )}
        </div>

        {/* Detail panel content */}
        <CategoryDetailPanel
          key={displayedNode?._id ?? "empty"}
          node={displayedNode}
          categories={categories}
          hook={hook}
          onDeleted={handleDeleted}
          onAddChild={handleAddChild}
          onSelectById={handleSelectById}
        />
      </div>

      {/* ── Panel Kanan: Add Category Form ── */}
      <div className="w-full shrink-0 rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] xl:w-72">
        <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {addChildTarget ? "Add Child Category" : "Add New Category"}
          </h3>
        </div>
        <div className="p-5">
          <AddCategoryForm
            categories={allCategories}
            defaultParent={addChildTarget}
            onSubmit={hook.createCategory}
            onCancel={addChildTarget ? () => setAddChildTarget(null) : undefined}
          />
        </div>
      </div>
    </div>
  );
}