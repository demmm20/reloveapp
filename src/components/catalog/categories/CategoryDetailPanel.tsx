"use client";
import { useBrands } from "@/hooks/useBrands";
import { useState, useEffect } from "react";
import { CategoryNode, CategoryFlat, UseCategoriesReturn } from "@/hooks/useCategories";

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Format ISO date string ke format Indonesia (contoh: 11 September 2025)
 * @param iso - ISO date string atau undefined
 * @returns Formatted date string atau "—" jika invalid
 */
function formatDate(iso: string | undefined): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

/**
 * Tentukan tipe kategori berdasarkan depth dan childCount
 * @returns "Root" | "Parent" | "Child (Leaf)"
 */
function getCategoryType(node: CategoryNode): string {
  if (node.depth === 0) return "Root";
  if (node.childCount === 0 && node.children.length === 0) return "Child (Leaf)";
  return "Parent";
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Baris informasi di panel detail (label + value)
 */
function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-0 dark:border-gray-800">
      <span className="min-w-[130px] shrink-0 text-sm text-gray-500 dark:text-gray-400">
        {label}
      </span>
      <span className="text-right text-sm font-medium text-gray-800 dark:text-white/90">
        {value}
      </span>
    </div>
  );
}

// ============================================================================
// DELETE DIALOG
// ============================================================================

interface DeleteDialogProps {
  category: CategoryNode;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

/**
 * Dialog konfirmasi hapus kategori
 * Menangani error 409 (Conflict) jika kategori masih punya produk aktif
 */
function DeleteDialog({ category, onConfirm, onCancel }: DeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await onConfirm();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status: number; data?: { message?: string } } };
      if (axiosErr?.response?.status === 409) {
        setError(axiosErr.response.data?.message ?? "Category has active products or subcategories");
      } else {
        setError(err instanceof Error ? err.message : "Gagal menghapus kategori");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900">
        {/* Header */}
        <div className="border-b border-gray-100 px-6 py-5 dark:border-gray-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" className="text-red-500">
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

        {/* Error message */}
        {error && (
          <div className="mx-6 mt-4 rounded-lg bg-red-50 px-4 py-3 dark:bg-red-500/10">
            <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 px-6 py-5">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting || !!error}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <svg className="h-3.5 w-3.5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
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

// ============================================================================
// EDIT FORM (INLINE)
// ============================================================================

interface EditFormProps {
  node: CategoryNode;
  categories: CategoryFlat[];
  onSave: (payload: { name: string; slug: string }) => Promise<void>;
  onCancel: () => void;
}

/**
 * Form edit kategori (nama & slug)
 * Muncul inline di panel detail saat mode edit aktif
 */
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
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const msg = axiosErr?.response?.data?.message;
      setError(msg ?? (err instanceof Error ? err.message : "Gagal menyimpan"));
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
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Nama</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Slug</label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 font-mono text-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        />
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button
          onClick={onCancel}
          disabled={isSaving}
          className="flex-1 rounded-lg border border-gray-200 bg-white py-2 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300"
        >
          Batal
        </button>
        <button
          onClick={handleSave}
          disabled={isSaving || !name.trim() || !slug.trim()}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 py-2 text-xs font-medium text-white transition-colors hover:bg-brand-600 disabled:opacity-60"
        >
          {isSaving ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

interface CategoryDetailPanelProps {
  /** Kategori yang sedang dipilih (null = tidak ada) */
  node: CategoryNode | null;
  /** Flat list kategori (untuk dropdown, dll) */
  categories: CategoryFlat[];
  /** Hook methods dari useCategories */
  hook: Pick<UseCategoriesReturn, "updateCategory" | "deleteCategory" | "createCategory">;
  /** Callback setelah kategori berhasil dihapus */
  onDeleted: () => void;
  /** Callback saat tombol "Add Child" diklik */
  onAddChild: (parentNode: CategoryNode) => void;
  /** Navigasi ke kategori lain via ID (untuk breadcrumb) */
  onSelectById: (id: string) => void;
}

/**
 * Panel detail kategori (muncul di sebelah kanan tree)
 * Menampilkan informasi kategori, actions (Add Child, Edit, Delete),
 * dan tabel brand yang terkait dengan kategori ini.
 */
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

  // Fetch brand yang support kategori ini
  const { brands, isLoading: brandsLoading } = useBrands({
    categoryId: node?._id,
    limit: 10,
  });

  // Reset UI state saat node berganti (hindari state bocor ke node lain)
  useEffect(() => {
    setIsEditing(false);
    setShowDeleteDialog(false);
  }, [node?._id]);

  // Tampilan placeholder jika tidak ada node yang dipilih
  if (!node) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="mb-4 text-gray-200 dark:text-gray-700">
          <path d="M3 7a2 2 0 012-2h3l2 2h9a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M9 12h6M12 9v6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <p className="text-sm font-medium text-gray-400">Pilih kategori</p>
        <p className="mt-1 text-xs text-gray-300 dark:text-gray-600">
          Klik node di tree untuk melihat detail
        </p>
      </div>
    );
  }

  // Nama parent kategori (dari ancestors terakhir)
  const parentName = node.ancestors.length > 0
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
      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <DeleteDialog
          category={node}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteDialog(false)}
        />
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header: Nama & Path */}
        <div className="border-b border-gray-100 px-6 py-5 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{node.name}</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{node.slug}</p>
        </div>

        {/* Info Rows */}
        <div className="flex-1 overflow-y-auto px-6">
          <div className="py-2">
            <InfoRow label="Category Type" value={getCategoryType(node)} />
            <InfoRow label="Parent Category" value={parentName} />
            <InfoRow
              label="Total Produk"
              value={<span className="font-semibold text-gray-900 dark:text-white">{node.totalProducts ?? 0}</span>}
            />
            <InfoRow
              label="Total Brand"
              value={<span className="font-semibold text-gray-900 dark:text-white">{node.totalBrands ?? 0}</span>}
            />
            <InfoRow label="Depth" value={node.depth} />
            <InfoRow
              label="Status"
              value={
                node.isActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                    Inactive
                  </span>
                )
              }
            />
            <InfoRow label="Created" value={formatDate(node.createdAt)} />
          </div>

          {/* Edit Form (inline) */}
          {isEditing && (
            <div className="pb-4">
              <EditForm
                node={node}
                categories={categories}
                onSave={handleSaveEdit}
                onCancel={() => setIsEditing(false)}
              />
            </div>
          )}

          {/* Action Buttons */}
          {!isEditing && (
            <div className="flex flex-wrap gap-2 pb-4">
              <button
                onClick={() => onAddChild(node)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                Add Child
              </button>

              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M11.5 2.5a1.414 1.414 0 012 2L5 13H3v-2L11.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
                Edit
              </button>

              <button
                onClick={() => setShowDeleteDialog(true)}
                disabled={isEditing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M3 4h10M6 4V2.5a.5.5 0 01.5-.5h3a.5.5 0 01.5.5V4m2 0l-.7 8.4a1 1 0 01-1 .9H5.7a1 1 0 01-1-.9L4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Delete
              </button>
            </div>
          )}

          {/* Brands in This Category Table */}
          <div className="mb-6 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-800">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Brands in This Category
              </h3>
              <button className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M2 8h12M2 4h12M2 12h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              </button>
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
                    <td colSpan={3} className="px-4 py-8 text-center text-sm text-gray-400">
                      Loading...
                    </td>
                  </tr>
                ) : brands.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-sm text-gray-400">
                      No brands in this category
                    </td>
                  </tr>
                ) : (
                  brands.map((brand) => (
                    <tr key={brand._id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-2.5 font-medium text-gray-800 dark:text-gray-200">
                        {brand.name}
                      </td>
                      <td className="px-4 py-2.5">
                        {brand.isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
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
                        <button className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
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
      </div>
    </>
  );
}