"use client";

import { useEffect, useState } from "react";
import { useBrands } from "@/hooks/useBrands";
import { InfoRow } from "@/components/user-management/InfoRow";
import { formatDateId } from "@/utils/format";
import type { CategoryFlat, CategoryNode, UseCategoriesReturn } from "@/types/catalog";
import { getApiErrorMessage, getApiErrorStatus } from "@/utils/api-error";

// ── Helpers ───────────────────────────────────────────────────────────────────

function getCategoryType(node: CategoryNode): string {
  if (node.depth === 0) return "Root";
  if (node.childCount === 0 && node.children.length === 0) return "Child (Leaf)";
  return "Parent";
}

// ── Delete Dialog ─────────────────────────────────────────────────────────────

interface DeleteDialogProps {
  category: CategoryNode;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

function DeleteDialog({ category, onConfirm, onCancel }: DeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await onConfirm();
    } catch (err: unknown) {
      if (getApiErrorStatus(err) === 409) {
        setError(getApiErrorMessage(err, "Category has active products or subcategories"));
      } else {
        setError(getApiErrorMessage(err, "Gagal menghapus kategori"));
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900">
        <div className="border-b border-gray-100 px-6 py-5 dark:border-gray-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-error-50 dark:bg-error-500/10">
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              className="text-error-500"
            >
              <path
                d="M9 11V7m0 8h.01M4.929 4.929C7.757 2.1 12.243 2.1 15.07 4.929c2.829 2.828 2.829 7.314 0 10.142-2.827 2.829-7.313 2.829-10.141 0-2.829-2.828-2.829-7.314 0-10.142z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h3 className="mt-3 text-base font-semibold text-gray-900 dark:text-white">
            Hapus Kategori?
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            <span className="font-medium text-gray-700 dark:text-gray-200">
              &quot;{category.name}&quot;
            </span>{" "}
            akan dihapus secara permanen. Tindakan ini tidak bisa dibatalkan.
          </p>
        </div>

        {error && (
          <div className="mx-6 mt-4 rounded-lg bg-error-50 px-4 py-3 dark:bg-error-500/10">
            <p className="text-sm font-medium text-error-600 dark:text-error-400">
              {error}
            </p>
          </div>
        )}

        <div className="flex gap-3 px-6 py-5">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:opacity-60 dark:border-gray-700 dark:bg-transparent dark:text-gray-300"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting || !!error}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-error-500 text-sm font-medium text-white hover:bg-error-600 focus:outline-none focus:ring-4 focus:ring-error-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <svg
                  className="h-3.5 w-3.5 animate-spin"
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
                Menghapus...
              </>
            ) : (
              "Hapus"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Edit Form (inline) ────────────────────────────────────────────────────────

interface EditFormProps {
  node: CategoryNode;
  onSave: (payload: { name: string; slug: string }) => Promise<void>;
  onCancel: () => void;
}

function EditForm({ node, onSave, onCancel }: EditFormProps) {
  const [name, setName] = useState(node.name);
  const [slug, setSlug] = useState(node.slug);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim() || !slug.trim()) return;
    setIsSaving(true);
    setError(null);
    try {
      await onSave({ name: name.trim(), slug: slug.trim() });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Gagal menyimpan"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-brand-200 bg-brand-50/30 p-4 dark:border-brand-500/20 dark:bg-brand-500/5">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
        Edit Kategori
      </p>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">
          Nama
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">
          Slug
        </label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 font-mono text-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        />
      </div>

      {error && <p className="text-xs text-error-500">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button
          onClick={onCancel}
          disabled={isSaving}
          className="flex h-9 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-xs font-medium text-gray-600 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-transparent dark:text-gray-300"
        >
          Batal
        </button>
        <button
          onClick={handleSave}
          disabled={isSaving || !name.trim() || !slug.trim()}
          className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-xs font-medium text-white hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

interface CategoryDetailPanelProps {
  node: CategoryNode | null;
  categories: CategoryFlat[];
  hook: Pick<UseCategoriesReturn, "updateCategory" | "deleteCategory" | "createCategory">;
  onDeleted: () => void;
  onAddChild: (parentNode: CategoryNode) => void;
  onSelectById: (id: string) => void;
}

export default function CategoryDetailPanel({
  node,
  categories,
  hook,
  onDeleted,
  onAddChild,
  onSelectById,
}: CategoryDetailPanelProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const { data: brandsData, isPending: brandsLoading } = useBrands(
    {
      page: 1,
      limit: 10,
      categoryId: node?._id,
    },
    { enabled: !!node?._id },
  );
  const brands = brandsData?.items ?? [];

  useEffect(() => {
    setIsEditing(false);
    setShowDeleteDialog(false);
  }, [node]);

  // Empty state — konsisten dengan Buyers/Sellers empty state
  if (!node) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          className="mb-4 text-gray-200 dark:text-gray-700"
        >
          <path
            d="M3 7a2 2 0 012-2h3l2 2h9a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M9 12h6M12 9v6"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
        <p className="text-sm font-medium text-gray-400">Pilih kategori</p>
        <p className="mt-1 text-xs text-gray-300 dark:text-gray-600">
          Klik node di tree untuk melihat detail
        </p>
      </div>
    );
  }

  const parentName =
    node.ancestors.length > 0
      ? node.ancestors[node.ancestors.length - 1].name
      : "—";

  const handleDelete = async () => {
    await hook.deleteCategory(node._id);
    setShowDeleteDialog(false);
    onDeleted();
  };

  const handleSaveEdit = async (payload: { name: string; slug: string }) => {
    await hook.updateCategory(node._id, payload);
    setIsEditing(false);
  };

  return (
    <>
      {showDeleteDialog && (
        <DeleteDialog
          category={node}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteDialog(false)}
        />
      )}

      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Info rows — reuse InfoRow shared component */}
        <div className="px-6 py-2">
          <InfoRow label="Category Type" value={getCategoryType(node)} />
          <InfoRow label="Parent Category" value={parentName} />
          <InfoRow
            label="Total Produk"
            value={
              <span className="font-semibold text-gray-800 dark:text-white/90">
                {node.totalProducts ?? 0}
              </span>
            }
          />
          <InfoRow
            label="Total Brand"
            value={
              <span className="font-semibold text-gray-800 dark:text-white/90">
                {node.totalBrands ?? 0}
              </span>
            }
          />
          <InfoRow label="Depth" value={node.depth} />
          <InfoRow
            label="Status"
            value={
              node.isActive ? (
                <span className="inline-flex items-center rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-medium text-success-700 dark:bg-success-500/10 dark:text-success-400">
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                  Inactive
                </span>
              )
            }
          />
          <InfoRow
            label="Created"
            value={node.createdAt ? formatDateId(node.createdAt) : "—"}
          />
        </div>

        {/* Edit form atau action buttons */}
        <div className="px-6 pb-4">
          {isEditing ? (
            <EditForm
              node={node}
              onSave={handleSaveEdit}
              onCancel={() => setIsEditing(false)}
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onAddChild(node)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 3v10M3 8h10"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                Add Child
              </button>

              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M11.5 2.5a1.414 1.414 0 012 2L5 13H3v-2L11.5 2.5z"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
                Edit
              </button>

              <button
                onClick={() => setShowDeleteDialog(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-error-200 bg-error-50 px-3 text-xs font-medium text-error-600 hover:bg-error-100 focus:outline-none focus:ring-4 focus:ring-error-500/10 dark:border-error-500/20 dark:bg-error-500/10 dark:text-error-400 dark:hover:bg-error-500/20"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 4h10M6 4V2.5a.5.5 0 01.5-.5h3a.5.5 0 01.5.5V4m2 0l-.7 8.4a1 1 0 01-1 .9H5.7a1 1 0 01-1-.9L4 4"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Brands in This Category table */}
        <div className="mx-6 mb-6 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
          <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Brands in This Category
            </h4>
          </div>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Brand Name
                </th>
                <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Status
                </th>
                <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {brandsLoading ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-8 text-center text-sm text-gray-400"
                  >
                    Loading...
                  </td>
                </tr>
              ) : brands.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-8 text-center text-sm text-gray-400"
                  >
                    No brands in this category
                  </td>
                </tr>
              ) : (
                brands.map((brand) => (
                  <tr
                    key={brand._id}
                    className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-2.5 font-medium text-gray-800 dark:text-gray-200">
                      {brand.name}
                    </td>
                    <td className="px-4 py-2.5">
                      {brand.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-50 px-2 py-0.5 text-xs font-medium text-success-700 dark:bg-success-500/10 dark:text-success-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                          Archived
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        title="View brand (coming soon)"
                        className="text-xs font-medium text-gray-400 disabled:cursor-not-allowed dark:text-gray-600"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}