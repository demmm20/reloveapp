"use client";
import { useState, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { AddBrandFormData, UpdateBrandPayload, CategoryOption } from "@/types/Brand";
import { apiCall } from "@/lib/axios";
import {
  useFloating,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
} from "@floating-ui/react";
import { useBrands } from "@/hooks/useBrands";

// ── Slug generator ────────────────────────────────────────────────────────────

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")   // hapus karakter non-word kecuali spasi dan -
    .replace(/[\s_]+/g, "-")    // spasi & underscore → dash
    .replace(/-+/g, "-")        // multi-dash → single dash
    .replace(/^-|-$/g, "");     // trim dash di awal/akhir
}

// ── Category Multi-Select ─────────────────────────────────────────────────────

interface CategoryMultiSelectProps {
  selected: string[];
  onChange: (ids: string[]) => void;
  categories: CategoryOption[];
  isLoading?: boolean;
}

function CategoryMultiSelect({ selected, onChange, categories, isLoading }: CategoryMultiSelectProps) {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: "bottom-start",
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "listbox" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  // Filter berdasarkan search (pakai categories dari props)
  const filtered = categories.filter((c: CategoryOption) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (id: string) => {
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id]
    );
  };

  // Ambil nama kategori yang dipilih dari categories (bukan PLACEHOLDER)
  const selectedNames = categories
    .filter((c: CategoryOption) => selected.includes(c._id))
    .map((c: CategoryOption) => c.name);

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        type="button"
        ref={refs.setReference}
        {...getReferenceProps()}
        className="flex h-10 w-full items-center justify-between rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 transition-colors focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
      >
        <span className="truncate">
          {selected.length === 0
            ? "Pilih Kategori"
            : selectedNames.slice(0, 2).join(", ") +
              (selected.length > 2 ? ` +${selected.length - 2}` : "")}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          className={`flex-shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
        >
          <path
            d="M3.833 5.917L8 10.083l4.167-4.166"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Dropdown Content */}
      {isOpen && (
        <div
          ref={refs.setFloating}
          style={floatingStyles}
          {...getFloatingProps()}
          className="z-50 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
          {/* Loading State */}
          {isLoading && (
            <div className="p-4 text-center text-sm text-gray-400">
              Memuat kategori...
            </div>
          )}

          {/* Search Input */}
          {!isLoading && (
            <div className="border-b border-gray-100 p-2 dark:border-gray-800">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kategori..."
                className="h-8 w-full rounded-md border border-gray-200 px-3 text-sm focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          )}

          {/* Options List */}
          {!isLoading && (
            <div className="max-h-48 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <p className="py-3 text-center text-xs text-gray-400">
                  {search ? "Tidak ditemukan" : "Tidak ada kategori"}
                </p>
              ) : (
                filtered.map((cat: CategoryOption) => {
                  const checked = selected.includes(cat._id);
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => toggle(cat._id)}
                      className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <span
                        className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-colors ${
                          checked
                            ? "border-brand-500 bg-brand-500"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {checked && (
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <path
                              d="M2 6l3 3 5-5"
                              stroke="white"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                      <span className="text-gray-700 dark:text-gray-300">
                        {cat.name}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {/* Footer - Clear All */}
          {!isLoading && selected.length > 0 && (
            <div className="border-t border-gray-100 p-2 dark:border-gray-800">
              <button
                type="button"
                onClick={() => {
                  onChange([]);
                  setIsOpen(false);
                }}
                className="w-full rounded-md py-1.5 text-xs text-gray-500 hover:text-red-500 dark:text-gray-400"
              >
                Hapus semua
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Logo Upload Preview ───────────────────────────────────────────────────────

interface LogoUploadProps {
  file:     File | null;
  onChange: (f: File | null) => void;
}

function LogoUpload({ file, onChange }: LogoUploadProps) {
  const inputRef  = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

const handleFile = useCallback((f: File) => {
  // Validate: image only, max 5MB
  const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
  if (!ALLOWED_MIMES.includes(f.type)) {
    alert("Logo harus berformat JPEG, PNG, atau WebP");
    return;
  }
  if (f.size > 5 * 1024 * 1024) {
    alert("Ukuran file maksimal 5MB.");
    return;
  }
  onChange(f);
  // Preview di-set via useEffect
}, [onChange]);

  // Tambah useEffect untuk handle preview dan cleanup
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleClear = () => {
    onChange(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      {preview ? (
        /* Preview state */
        <div className="relative flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800/50">
          <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-700">
            <Image src={preview} alt="Logo preview" fill className="object-contain p-1" sizes="56px" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-800 dark:text-white/80">
              {file?.name}
            </p>
            <p className="text-xs text-gray-400">
              {file ? (file.size / 1024).toFixed(1) + " KB" : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        /* Drop zone state */
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 py-6 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/20 dark:border-gray-700 dark:bg-gray-800/30 dark:hover:border-brand-600"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-gray-400">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Klik atau drag logo di sini
            </p>
            <p className="mt-0.5 text-xs text-gray-400">PNG, JPG, WebP · Maks 5MB</p>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg, image/png, image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
    </div>
  );
}

// ── Add Brand Form ────────────────────────────────────────────────────────────

interface AddBrandFormProps {
  onSuccess?: () => void;
  onCancel?:  () => void;
  initialData?: {
    _id: string;
    name: string;
    slug: string;
    website?: string;
    categoryIds: string[];
    logoUrl?: string;
  };
  isEditing?: boolean;
  categories?: CategoryOption[]; 
  isLoadingCategories?: boolean; 
}

export default function AddBrandForm({
  onSuccess, onCancel, initialData, isEditing,
  categories = [],                      
  isLoadingCategories = false,          
}: AddBrandFormProps) {
  const { updateBrand, refresh } = useBrands();
  const [form, setForm] = useState<AddBrandFormData>({
    name: initialData?.name || "",
    slug: initialData?.slug || "",
    website: initialData?.website || "",
    categoryIds: initialData?.categoryIds || [],
    logoFile: null,
  });

  console.log('[AddBrandForm] initialData.categoryIds:', initialData?.categoryIds);
console.log('[AddBrandForm] categories prop length:', categories.length);
  const [slugManual, setSlugManual] = useState(false);
  const [isSubmitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
  if (!initialData) return;
  setForm(f => ({
    ...f,
    categoryIds: initialData.categoryIds ?? [],
  }));
}, [initialData?._id]);

  // ── Name → auto-gen slug ──────────────────────────────────────────────────
  // Safe: hanya update slug kalau user belum manual edit slug
  const handleNameChange = (v: string) => {
    setForm((f) => ({
      ...f,
      name: v,
      // Hanya auto-gen kalau user belum manual edit slug field
      slug: slugManual ? f.slug : generateSlug(v),
    }));
  };

  const handleSlugChange = (v: string) => {
    setSlugManual(true);
    setForm((f) => ({ ...f, slug: v }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setSubmitError("Nama brand wajib diisi.");
      return;
    }
    if (!form.slug.trim()) {
      setSubmitError("Slug wajib diisi.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      if (isEditing && initialData) {
        const payload: UpdateBrandPayload = {
          name: form.name,
          slug: form.slug,
          website: form.website || undefined,
          categoryIds: form.categoryIds,
        };
        await updateBrand(initialData._id, payload, form.logoFile);
      } else {
        const formData = new FormData();
        formData.append("name", form.name);
        formData.append("slug", form.slug);
        if (form.website?.trim()) formData.append("website", form.website.trim()); // ← fix website juga
        if (form.categoryIds.length > 0) {
          formData.append("supportedCategoryIds", JSON.stringify(form.categoryIds));
        }
        if (form.logoFile) formData.append("logo", form.logoFile);

        await apiCall.post("/brands/admin", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setForm({ name: "", slug: "", website: "", categoryIds: [], logoFile: null });
      setSlugManual(false);
      onSuccess?.();
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || err.message || "Gagal membuat brand. Coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white/90">
        {isEditing ? "Edit Brand" : "Add New Brand"}
      </h3>

      {/* Brand Name */}
      <FormField label="Brand Name" required>
        <input
          type="text"
          value={form.name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="ex. Celana"
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
        />
      </FormField>

      {/* Slug */}
      <FormField label="Slug" hint="Slug digunakan sebagai URL kategori">
        <input
          type="text"
          value={form.slug}
          onChange={(e) => handleSlugChange(e.target.value)}
          placeholder="fashion-wanita/blouse"
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 font-mono text-sm text-gray-800 placeholder:font-sans placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
        />
      </FormField>

      {/* Official Website */}
      <FormField label="Official Website">
        <input
          type="url"
          value={form.website}
          onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
          placeholder="URL"
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
        />
      </FormField>

      {/* Kategori multi-select */}
      <FormField label="Kategori">
        <CategoryMultiSelect
          selected={form.categoryIds}
          onChange={(ids) => setForm((f) => ({ ...f, categoryIds: ids }))}
          categories={categories}
          isLoading={isLoadingCategories}
        />
      </FormField>

      {/* Logo Upload */}
      <FormField label="Logo Brand">
        <LogoUpload
          file={form.logoFile}
          onChange={(file) => setForm((f) => ({ ...f, logoFile: file }))}
        />
      </FormField>

      {/* Error */}
      {submitError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {submitError}
        </p>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex flex-1 items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-500 dark:hover:bg-brand-600"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-1.5">
              <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Menyimpan...
            </span>
          ) : (
            isEditing ? "Update Brand" : "Create Brand"
          )}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

// ── FormField wrapper ─────────────────────────────────────────────────────────

function FormField({
  label,
  hint,
  required,
  children,
}: {
  label:    string;
  hint?:    string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
    </div>
  );
}