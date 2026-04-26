"use client";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type {
  CategoryFlat,
  CategoryNode,
  CreateCategoryPayload,
} from "@/types/catalog";
import { buildPathPreview } from "@/utils/category-tree";
import { generateSlug } from "@/utils/slug";
import { getApiErrorMessage, getApiErrorStatus } from "@/utils/api-error";

const categorySchema = z.object({
  name: z.string().trim().min(1, "Nama kategori wajib diisi.").max(100, "Nama terlalu panjang."),
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi.")
    .max(120, "Slug terlalu panjang.")
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  parentId: z.string(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface AddCategoryFormProps {
  /** Full list tanpa filter — dari allCategories, bukan categories */
  categories: CategoryFlat[];
  /** Pre-fill parent saat "Add Child" diklik dari detail panel */
  defaultParent?: CategoryNode | null;
  onSubmit: (payload: CreateCategoryPayload) => Promise<CategoryNode>;
  onCancel?: () => void;
}

function buildParentOptions(
  flat: CategoryFlat[],
): { value: string; label: string; path: string }[] {
  return flat
    .filter((c) => c.isActive)
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((c) => ({ value: c._id, label: c.name, path: c.path }));
}

export default function AddCategoryForm({
  categories,
  defaultParent,
  onSubmit,
  onCancel,
}: AddCategoryFormProps): React.ReactElement {
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, dirtyFields },
    setError,
    setValue,
    watch,
    reset,
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      parentId: defaultParent?._id ?? "",
    },
  });

  const nameValue = watch("name");
  const slugValue = watch("slug");
  const parentIdValue = watch("parentId");

  useEffect(() => {
    if (!dirtyFields.slug) {
      setValue("slug", generateSlug(nameValue ?? ""), { shouldValidate: false });
    }
  }, [nameValue, dirtyFields.slug, setValue]);

  useEffect(() => {
    setValue("parentId", defaultParent?._id ?? "", { shouldValidate: false });
  }, [defaultParent, setValue]);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(false), 2000);
    return () => clearTimeout(t);
  }, [success]);

  const parentOptions = useMemo(() => buildParentOptions(categories), [categories]);
  const pathPreview = buildPathPreview(parentIdValue || null, slugValue ?? "", categories);
  const selectedParentName = parentIdValue
    ? categories.find((c) => c._id === parentIdValue)?.name ?? ""
    : "";

  const onValid = async (values: CategoryFormValues) => {
    try {
      await onSubmit({
        name: values.name,
        slug: values.slug,
        parentId: values.parentId || null,
      });
      reset({
        name: "",
        slug: "",
        parentId: defaultParent?._id ?? "",
      });
      setSuccess(true);
    } catch (err: unknown) {
      const status = getApiErrorStatus(err);
      const fallback = status === 409
        ? "Data sudah digunakan, coba nilai lain"
        : "Gagal membuat kategori";
      const message = getApiErrorMessage(err, fallback);

      if (status === 409) {
        const target = /slug/i.test(message) ? "slug" : "name";
        setError(target, { type: "server", message });
      } else {
        setError("root", { type: "server", message });
      }
    }
  };

  const handleCancel = () => {
    reset({ name: "", slug: "", parentId: "" });
    onCancel?.();
  };

  return (
    <form noValidate onSubmit={handleSubmit(onValid)} className="flex flex-col gap-5">
      <div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
          {defaultParent ? `Add Child to "${defaultParent.name}"` : "Add New Category"}
        </h3>
        <p className="mt-0.5 text-xs text-gray-400">
          Buat kategori baru untuk produk Relove
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-lg bg-success-50 px-4 py-3 dark:bg-success-500/10">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-success-500">
            <path d="M3 8.5L6.5 12L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="text-sm font-medium text-success-700 dark:text-success-400">Kategori berhasil dibuat!</p>
        </div>
      )}

      {errors.root?.message && (
        <div className="rounded-lg bg-error-50 px-4 py-3 dark:bg-error-500/10">
          <p className="text-sm text-error-600 dark:text-error-400">{errors.root.message}</p>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="category-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Category Name{" "}
          <span className="text-error-500" aria-hidden="true">*</span>
        </label>
        <input
          id="category-name"
          type="text"
          {...register("name")}
          aria-invalid={!!errors.name}
          placeholder="ex. Celana"
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
        />
        {errors.name?.message && (
          <p role="alert" className="text-xs text-error-600 dark:text-error-400">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="category-slug" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Slug{" "}
            <span className="text-error-500" aria-hidden="true">*</span>
          </label>
          {dirtyFields.slug && (
            <button
              type="button"
              onClick={() =>
                setValue("slug", generateSlug(nameValue ?? ""), {
                  shouldDirty: false,
                  shouldValidate: true,
                })
              }
              className="text-xs text-brand-500 hover:underline"
            >
              Reset auto
            </button>
          )}
        </div>
        <input
          id="category-slug"
          type="text"
          {...register("slug")}
          aria-invalid={!!errors.slug}
          placeholder="ex. celana"
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 font-mono text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
        />
        {errors.slug?.message ? (
          <p role="alert" className="text-xs text-error-600 dark:text-error-400">
            {errors.slug.message}
          </p>
        ) : (
          <p className="text-xs text-gray-400">Slug digunakan sebagai URL kategori</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="category-parent" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Category Parent
        </label>
        <div className="relative">
          <select
            id="category-parent"
            {...register("parentId")}
            className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm text-gray-800 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="">— Tidak ada (Root) —</option>
            {parentOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.path}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M3.833 5.917L8 10.083l4.167-4.166" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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
            {slugValue || "slug-akan-muncul-di-sini"}
          </p>
        )}
      </div>

      <div className="flex gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="flex-1 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <svg className="h-3.5 w-3.5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Membuat...
            </>
          ) : (
            "Create Category"
          )}
        </button>
      </div>
    </form>
  );
}
