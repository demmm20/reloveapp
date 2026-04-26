"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useFloating,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
} from "@floating-ui/react";
import type { CategoryOption, UpdateBrandPayload } from "@/types/catalog";
import { useCreateBrand, useUpdateBrand } from "@/hooks/useBrands";
import { generateSlug } from "@/utils/slug";
import { getApiErrorMessage, getApiErrorStatus } from "@/utils/api-error";

const ALLOWED_LOGO_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_LOGO_BYTES = 5 * 1024 * 1024;

const brandSchema = z.object({
  name: z.string().trim().min(1, "Nama brand wajib diisi.").max(100, "Nama brand terlalu panjang."),
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi.")
    .max(120, "Slug terlalu panjang.")
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  website: z
    .string()
    .trim()
    .max(200, "URL terlalu panjang.")
    .url("URL website tidak valid.")
    .or(z.literal(""))
    .optional(),
  categoryIds: z.array(z.string().min(1)),
  logoFile: z
    .instanceof(File)
    .nullable()
    .refine((f) => !f || ALLOWED_LOGO_MIMES.includes(f.type as (typeof ALLOWED_LOGO_MIMES)[number]), {
      message: "Logo harus berformat JPEG, PNG, atau WebP.",
    })
    .refine((f) => !f || f.size <= MAX_LOGO_BYTES, {
      message: "Ukuran file maksimal 5MB.",
    }),
});

type BrandFormValues = z.infer<typeof brandSchema>;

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

  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);

  const filtered = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  };

  const selectedNames = categories.filter((c) => selected.includes(c._id)).map((c) => c.name);

  return (
    <div className="relative">
      <button
        type="button"
        // floating-ui returns a callback ref from refs.setReference; this is the
        // documented usage and is safe.
        // eslint-disable-next-line react-hooks/refs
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
          className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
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

      {isOpen && (
        <div
          // eslint-disable-next-line react-hooks/refs
          ref={refs.setFloating}
          style={floatingStyles}
          {...getFloatingProps()}
          className="z-50 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
          {isLoading && <div className="p-4 text-center text-sm text-gray-400">Memuat kategori...</div>}
          {!isLoading && (
            <div className="border-b border-gray-100 p-2 dark:border-gray-800">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kategori..."
                aria-label="Cari kategori"
                className="h-8 w-full rounded-md border border-gray-200 px-3 text-sm focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          )}
          {!isLoading && (
            <div className="max-h-48 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <p className="py-3 text-center text-xs text-gray-400">
                  {search ? "Tidak ditemukan" : "Tidak ada kategori"}
                </p>
              ) : (
                filtered.map((cat) => {
                  const checked = selected.includes(cat._id);
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => toggle(cat._id)}
                      className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          checked ? "border-brand-500 bg-brand-500" : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {checked && (
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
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
                      <span className="text-gray-700 dark:text-gray-300">{cat.name}</span>
                    </button>
                  );
                })
              )}
            </div>
          )}
          {!isLoading && selected.length > 0 && (
            <div className="border-t border-gray-100 p-2 dark:border-gray-800">
              <button
                type="button"
                onClick={() => {
                  onChange([]);
                  setIsOpen(false);
                }}
                className="w-full rounded-md py-1.5 text-xs text-gray-500 hover:text-error-500 dark:text-gray-400"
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

interface LogoUploadProps {
  file: File | null;
  onChange: (f: File | null) => void;
  errorMessage?: string;
}

function LogoUpload({ file, onChange, errorMessage }: LogoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Build the preview URL from `file` and clean it up when `file` changes.
  // Effect-based cleanup is necessary here because URL.createObjectURL leaks if
  // we don't revokeObjectURL on unmount/replace; this is the canonical pattern.
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f) onChange(f);
    },
    [onChange],
  );

  const handleClear = () => {
    onChange(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      {preview ? (
        <div className="relative flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800/50">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-700">
            <Image src={preview} alt="Logo preview" fill className="object-contain p-1" sizes="56px" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-800 dark:text-white/80">{file?.name}</p>
            <p className="text-xs text-gray-400">{file ? (file.size / 1024).toFixed(1) + " KB" : ""}</p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            aria-label="Hapus logo"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 py-6 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/20 dark:border-gray-700 dark:bg-gray-800/30 dark:hover:border-brand-600"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-gray-400">
            <path
              d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="17 8 12 3 7 8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Klik atau drag logo di sini</p>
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
          if (f) onChange(f);
        }}
      />
      {errorMessage && (
        <p role="alert" className="mt-1.5 text-xs text-error-600 dark:text-error-400">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

interface AddBrandFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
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
  onSuccess,
  onCancel,
  initialData,
  isEditing,
  categories = [],
  isLoadingCategories = false,
}: AddBrandFormProps): React.ReactElement {
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting, dirtyFields },
    setError,
    setValue,
    watch,
    reset,
  } = useForm<BrandFormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      slug: initialData?.slug ?? "",
      website: initialData?.website ?? "",
      categoryIds: initialData?.categoryIds ?? [],
      logoFile: null,
    },
  });

  // RHF's `watch()` returns a fresh value each render. Compiler can't memoize
  // it; runtime correctness is unaffected.
  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const nameValue = watch("name");

  // Auto-derive slug from name until the user manually edits the slug field.
  // This is the canonical RHF pattern for derived form fields.
  useEffect(() => {
    if (!dirtyFields.slug) {
      setValue("slug", generateSlug(nameValue ?? ""), { shouldValidate: false });
    }
  }, [nameValue, dirtyFields.slug, setValue]);

  useEffect(() => {
    if (!initialData) return;
    reset({
      name: initialData.name ?? "",
      slug: initialData.slug ?? "",
      website: initialData.website ?? "",
      categoryIds: initialData.categoryIds ?? [],
      logoFile: null,
    });
  }, [initialData, reset]);

  const onSubmit = async (values: BrandFormValues) => {
    try {
      if (isEditing && initialData) {
        const payload: UpdateBrandPayload = {
          name: values.name,
          slug: values.slug,
          website: values.website?.trim() ? values.website.trim() : undefined,
          categoryIds: values.categoryIds,
        };
        await updateBrand.mutateAsync({
          id: initialData._id,
          payload,
          logoFile: values.logoFile,
        });
      } else {
        await createBrand.mutateAsync({
          payload: {
            name: values.name,
            slug: values.slug,
            website: values.website?.trim() ? values.website.trim() : undefined,
            categoryIds: values.categoryIds,
          },
          logoFile: values.logoFile,
        });
      }

      reset({ name: "", slug: "", website: "", categoryIds: [], logoFile: null });
      onSuccess?.();
    } catch (err: unknown) {
      const status = getApiErrorStatus(err);
      const message = getApiErrorMessage(err, "Gagal menyimpan brand");

      if (status === 409) {
        const target = /slug/i.test(message) ? "slug" : "name";
        setError(target, { type: "server", message });
      } else {
        setError("root", { type: "server", message });
      }
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white/90">
        {isEditing ? "Edit Brand" : "Add New Brand"}
      </h3>

      <FormField label="Brand Name" required errorMessage={errors.name?.message}>
        <input
          type="text"
          {...register("name")}
          placeholder="ex. Celana"
          aria-invalid={!!errors.name}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
        />
      </FormField>

      <FormField
        label="Slug"
        required
        hint="Slug digunakan sebagai URL kategori"
        errorMessage={errors.slug?.message}
      >
        <input
          type="text"
          {...register("slug")}
          placeholder="fashion-wanita/blouse"
          aria-invalid={!!errors.slug}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 font-mono text-sm text-gray-800 placeholder:font-sans placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
        />
      </FormField>

      <FormField label="Official Website" errorMessage={errors.website?.message}>
        <input
          type="url"
          {...register("website")}
          placeholder="URL"
          aria-invalid={!!errors.website}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
        />
      </FormField>

      <FormField label="Kategori" errorMessage={errors.categoryIds?.message}>
        <Controller
          name="categoryIds"
          control={control}
          render={({ field }) => (
            <CategoryMultiSelect
              selected={field.value}
              onChange={field.onChange}
              categories={categories}
              isLoading={isLoadingCategories}
            />
          )}
        />
      </FormField>

      <FormField label="Logo Brand">
        <Controller
          name="logoFile"
          control={control}
          render={({ field, fieldState }) => (
            <LogoUpload
              file={field.value}
              onChange={field.onChange}
              errorMessage={fieldState.error?.message}
            />
          )}
        />
      </FormField>

      {errors.root?.message && (
        <p
          role="alert"
          className="rounded-lg bg-error-50 px-4 py-3 text-sm text-error-600 dark:bg-error-500/10 dark:text-error-400"
        >
          {errors.root.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex flex-1 items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-500 dark:hover:bg-brand-600"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-1.5">
              <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Menyimpan...
            </span>
          ) : isEditing ? (
            "Update Brand"
          ) : (
            "Create Brand"
          )}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

interface FormFieldProps {
  label: string;
  hint?: string;
  required?: boolean;
  errorMessage?: string;
  children: React.ReactNode;
}

function FormField({ label, hint, required, errorMessage, children }: FormFieldProps): React.ReactElement {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && (
          <span className="ml-0.5 text-error-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {errorMessage ? (
        <p role="alert" className="text-xs text-error-600 dark:text-error-400">
          {errorMessage}
        </p>
      ) : hint ? (
        <p className="text-xs text-gray-400">{hint}</p>
      ) : null}
    </div>
  );
}
