"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useCategories, CategoryNode } from "@/hooks/useCategories";
import CategoryTree from "@/components/catalog/categories/CategoryTree";
import CategoryDetailPanel from "@/components/catalog/categories/CategoryDetailPanel";
import AddCategoryForm from "@/components/catalog/categories/AddCategoryForm";

export default function CategoriesPageClient() {
  const hook = useCategories();

  // allCategories = full list tanpa filter search, untuk dropdown Add Form
  const { tree, categories, allCategories, isLoading, error, search, setSearch } = hook;

  const [selectedNode, setSelectedNode] = useState<CategoryNode | null>(null);
  const [addChildTarget, setAddChildTarget] = useState<CategoryNode | null>(null);

  useEffect(() => {
    console.log("🔍 DEBUG selectedNode:", selectedNode);
    console.log("🔍 DEBUG ancestors:", selectedNode?.ancestors);
  }, [selectedNode]);

  // ── Sync selectedNode setelah refresh ─────────────────────────────────────
  // FIX: setelah createCategory / updateCategory, hook memanggil refresh() yang
  // fetch ulang data. selectedNode adalah snapshot lama — childCount, name, slug
  // tidak ter-update. Kita sync dari allCategories (bukan categories agar tidak
  // terpengaruh search filter) setiap kali data berubah.
  //
  // Catatan: selectedNode sengaja TIDAK dimasukkan ke dependency array untuk
  // menghindari infinite loop. Effect ini hanya berjalan saat allCategories berubah.
  useEffect(() => {
    if (!selectedNode) return;
    const updated = allCategories.find((c) => c._id === selectedNode._id);
    if (!updated) return;
    // Hanya update jika ada field yang berubah (shallow compare key fields)
    if (
      updated.name       !== selectedNode.name       ||
      updated.slug       !== selectedNode.slug       ||
      updated.childCount !== selectedNode.childCount ||
      updated.isActive   !== selectedNode.isActive   ||
      updated.parentId   !== selectedNode.parentId   ||
      updated.depth      !== selectedNode.depth      ||
      updated.path       !== selectedNode.path       ||
      JSON.stringify(updated.ancestors) !== JSON.stringify(selectedNode.ancestors)
    ) {
      setSelectedNode((prev) => prev ? { ...prev, ...updated } : null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allCategories]);

  // IDs yang harus expand by default (ancestor dari selectedNode)
  const defaultExpandIds = useMemo(() => {
    if (!selectedNode) return new Set<string>();
    return new Set(selectedNode.ancestors.map((a) => a._id));
  }, [selectedNode]);

  const handleSelectNode = (node: CategoryNode) => {
    setSelectedNode((prev) => (prev?._id === node._id ? null : node));
    setAddChildTarget(null); // reset add child form
  };

  const handleDeleted = () => {
    setSelectedNode(null);
    setAddChildTarget(null);
  };

  const handleAddChild = (parentNode: CategoryNode) => {
    setAddChildTarget(parentNode);
  };

  const handleSelectById = useCallback((id: string) => {
    const found = allCategories.find((c) => c._id === id);
    if (!found) return;
    // tree akan expand sendiri karena defaultExpandIds di-derive dari ancestors
    const asNode: CategoryNode = {
      ...found,
      children: [],
      isSearchMatch: true,
    };
    setSelectedNode(asNode);
    setAddChildTarget(null);
  }, [allCategories]);

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:h-[calc(100vh-80px)] lg:overflow-hidden">

      {/* ══════════════════════════════════════════════════════════
          LEFT PANEL — Category Tree (25%)
      ══════════════════════════════════════════════════════════ */}
      <div className="flex w-full flex-shrink-0 flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] lg:w-64 lg:overflow-hidden">

        {/* Header */}
        <div className="border-b border-gray-100 px-4 py-4 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Categories List</h2>
        </div>

        {/* Search */}
        <div className="border-b border-gray-100 px-3 py-2.5 dark:border-gray-800">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                <path fillRule="evenodd" clipRule="evenodd" d="M3.042 9.374C3.042 5.877 5.877 3.042 9.375 3.042c3.498 0 6.333 2.835 6.333 6.332 0 3.497-2.835 6.332-6.333 6.332-3.498 0-6.333-2.835-6.333-6.332zm6.333-7.832C5.049 1.542 1.542 5.048 1.542 9.374c0 4.325 3.507 7.832 7.833 7.832 1.892 0 3.628-.671 4.982-1.788l2.82 2.82a.75.75 0 001.06-1.06l-2.817-2.818A7.795 7.795 0 0017.208 9.374c0-4.326-3.507-7.832-7.833-7.832z" fill="currentColor"/>
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-8 pr-3 text-sm placeholder:text-gray-400 focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500 dark:focus:bg-gray-700"
            />
            {/* Clear search button */}
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                aria-label="Clear search"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Tree */}
        <div className="max-h-80 overflow-y-auto px-2 py-2 lg:flex-1 lg:max-h-none">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <svg className="h-5 w-5 animate-spin text-brand-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            </div>
          )}
          {!isLoading && error && (
            <p className="px-2 py-4 text-center text-xs text-red-500">{error}</p>
          )}
          {!isLoading && !error && (
            <CategoryTree
              nodes={tree}
              selectedId={selectedNode?._id ?? null}
              onSelect={handleSelectNode}
              defaultExpandIds={defaultExpandIds}
              isSearchActive={search.trim().length > 0}
            />
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          CENTER PANEL — Detail (45%)
      ══════════════════════════════════════════════════════════ */}
      <div className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] lg:flex-1 lg:overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Category</h2>
            {selectedNode && (
              <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-gray-400">
                {selectedNode.ancestors.map((a, i) => (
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
                {selectedNode.ancestors.length > 0 && <span className="text-brand-400">›</span>}
                <span className="font-semibold text-brand-600 dark:text-brand-400">{selectedNode.name}</span>
              </p>
            )}
          </div>
        </div>

        {/* Content */}
        <CategoryDetailPanel
          key={selectedNode?._id ?? 'empty'}  // reset state internal panel saat ganti node
          node={selectedNode}
          categories={categories}
          hook={hook}
          onDeleted={handleDeleted}
          onAddChild={handleAddChild}
          onSelectById={handleSelectById}
        />
      </div>

      {/* ══════════════════════════════════════════════════════════
          RIGHT PANEL — Add Category Form (30%)
      ══════════════════════════════════════════════════════════ */}
      <div className="flex w-full flex-shrink-0 flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] lg:w-72 lg:overflow-hidden">
        {/* Header */}
        <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {addChildTarget ? "Add Child Category" : "Add New Category"}
          </h2>
        </div>

        {/* Form — pakai allCategories supaya dropdown parent tidak ter-filter search */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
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