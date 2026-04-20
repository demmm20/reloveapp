"use client";
import { useState, useEffect, useMemo } from "react";
import type {
  CategoryFlat,
  CategoryNode,
  CreateCategoryPayload,
} from "@/types/catalog";
import { generateSlug, buildPathPreview } from "@/types/catalog";

// ── Types ─────────────────────────────────────────────────────────────────────

interface AddCategoryFormProps {
  /** Full list tanpa filter — dari allCategories, bukan categories */
  categories:     CategoryFlat[];
  /** Pre-fill parent saat "Add Child" diklik dari detail panel */
  defaultParent?: CategoryNode | null;
  onSubmit: (payload: CreateCategoryPayload) => Promise<CategoryNode>;
  onCancel?:      () => void;
}

// ── Parent Dropdown ───────────────────────────────────────────────────────────

function buildParentOptions(
  flat: CategoryFlat[],
): { value: string; label: string; path: string }[] {
  return flat
    .filter((c) => c.isActive)
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((c) => ({ value: c._id, label: c.name, path: c.path }));
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function AddCategoryForm({
  categories,
  defaultParent,
  onSubmit,
  onCancel,
}: AddCategoryFormProps) {
  const [name, setName]             = useState("");
  const [slug, setSlug]             = useState("");
  const [slugEdited, setSlugEdited] = useState(false); // track apakah user sudah manual edit slug
  const [parentId, setParentId]     = useState<string>(defaultParent?._id ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [success, setSuccess]       = useState(false);

  // Pre-fill parent saat defaultParent berubah (dari "Add Child")
  useEffect(() => {
    setParentId(defaultParent?._id ?? "");
  }, [defaultParent?._id]);

  // Auto-gen slug dari name (hanya kalau user belum manual edit)
  useEffect(() => {
    if (!slugEdited) setSlug(generateSlug(name));
  }, [name, slugEdited]);

  // Reset success banner setelah 2 detik
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(false), 2000);
    return () => clearTimeout(t);
  }, [success]);

  const pathPreview    = buildPathPreview(parentId || null, slug, categories);
  const parentOptions = useMemo(() => buildParentOptions(categories), [categories]);
  const selectedParentName = parentId
    ? categories.find((c) => c._id === parentId)?.name ?? ""
    : "";

  const handleSubmit = async () => {
    if (!name.trim() || !slug.trim()) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        slug: slug.trim(),
        parentId: parentId || null,
      });
      // Reset form setelah sukses, pertahankan defaultParent
      setName("");
      setSlug("");
      setSlugEdited(false);
      setParentId(defaultParent?._id ?? "");
      setSuccess(true);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status: number; data?: { message?: string } } };
      if (axiosErr?.response?.status === 409) {
        // Tampilkan pesan dari BE, fallback ke pesan default
        const msg = axiosErr.response.data?.message;
        setError(msg ?? "Data sudah digunakan, coba nilai lain");
      } else {
        setError(err instanceof Error ? err.message : "Gagal membuat kategori");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setName("");
    setSlug("");
    setSlugEdited(false);
    setParentId("");
    setError(null);
    onCancel?.();
  };

  const isValid = name.trim().length > 0 && slug.trim().length > 0;

  return (
    <div className="flex flex-col gap-5">

      {/* Title */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
          {defaultParent ? `Add Child to "${defaultParent.name}"` : "Add New Category"}
        </h3>
        <p className="mt-0.5 text-xs text-gray-400">
          Buat kategori baru untuk produk Relove
        </p>
      </div>

      {/* Success feedback */}
      {success && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 dark:bg-green-500/10">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-green-500">
            <path d="M3 8.5L6.5 12L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <p className="text-sm font-medium text-green-700 dark:text-green-400">Kategori berhasil dibuat!</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 dark:bg-red-500/10">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* ── Category Name ── */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Category Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ex. Celana"
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
        />
      </div>

      {/* ── Slug ── */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Slug <span className="text-red-400">*</span>
          </label>
          {slugEdited && (
            <button
              onClick={() => { setSlug(generateSlug(name)); setSlugEdited(false); }}
              className="text-xs text-brand-500 hover:underline"
            >
              Reset auto
            </button>
          )}
        </div>
        <input
          type="text"
          value={slug}
          onChange={(e) => { setSlug(e.target.value); setSlugEdited(true); }}
          placeholder="ex. celana"
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 font-mono text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
        />
        <p className="text-xs text-gray-400">Slug digunakan sebagai URL kategori</p>
      </div>

      {/* ── Category Parent ── */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Category Parent
        </label>
        <div className="relative">
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm text-gray-800 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="">— Tidak ada (Root) —</option>
            {parentOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.path.split("/").map(() => "  ").join("")}{opt.label}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M3.833 5.917L8 10.083l4.167-4.166" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
        </div>
        {selectedParentName && (
          <p className="text-xs text-gray-400">
            Parent:{" "}
            <span className="font-medium text-gray-600 dark:text-gray-300">{selectedParentName}</span>
          </p>
        )}
      </div>

      {/* ── Path Preview ── */}
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800/50">
        <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">Path Preview</p>
        {pathPreview ? (
          <p className="break-all font-mono text-sm font-medium text-gray-800 dark:text-gray-200">
            {pathPreview.split("/").map((segment, i, arr) => (
              <span key={i}>
                <span className={i === arr.length - 1 ? "text-brand-600 dark:text-brand-400" : "text-gray-500"}>
                  {segment}
                </span>
                {i < arr.length - 1 && (
                  <span className="text-gray-300 dark:text-gray-600">/</span>
                )}
              </span>
            ))}
          </p>
        ) : (
          <p className="font-mono text-sm text-gray-300 dark:text-gray-600">
            {slug || "slug-akan-muncul-di-sini"}
          </p>
        )}
      </div>

      {/* ── Actions ── */}
      <div className="flex gap-3 pt-1">
        {onCancel && (
          <button
            onClick={handleCancel}
            disabled={isSubmitting}
            className="flex-1 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
        )}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !isValid}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <svg className="h-3.5 w-3.5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
              Membuat...
            </>
          ) : "Create Category"}
        </button>
      </div>
    </div>
  );
}