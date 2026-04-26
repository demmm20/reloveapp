"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { BrandRequest } from "@/types/catalog";
import { InfoRow } from "@/components/user-management/InfoRow";
import { formatDateId, formatRupiah } from "@/utils/format";
import { generateSlug } from "@/utils/slug";
import { getApiErrorMessage, getApiErrorStatus } from "@/utils/api-error";
import {
  useApproveBrandRequest,
  useBrandRequestDetail,
  useRejectBrandRequest,
} from "@/hooks/useBrandRequests";
import { useFlatCategories } from "@/hooks/useCategories";
import CategoryPicker from "@/components/catalog/shared/CategoryPicker";
import { BrandRequestStatusBadge } from "./BrandRequestStatusBadge";

interface BrandRequestDetailPanelProps {
  request: BrandRequest;
  onClose: () => void;
  onResolved: () => void;
}

const approveSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi.")
    .max(100, "Slug terlalu panjang.")
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  logoUrl: z.string().trim().url("URL logo tidak valid.").or(z.literal("")).optional(),
  heroUrl: z.string().trim().url("URL hero tidak valid.").or(z.literal("")).optional(),
  website: z
    .string()
    .trim()
    .url("URL website tidak valid.")
    .or(z.literal(""))
    .optional(),
  supportedCategoryIds: z.array(z.string().min(1)),
});
type ApproveFormValues = z.infer<typeof approveSchema>;

const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Alasan minimal 5 karakter.")
    .max(500, "Alasan terlalu panjang."),
});
type RejectFormValues = z.infer<typeof rejectSchema>;

type Mode = "view" | "approve" | "reject";

export default function BrandRequestDetailPanel({
  request,
  onClose,
  onResolved,
}: BrandRequestDetailPanelProps): React.ReactElement {
  // Re-fetch the populated detail so product / requester data is fresh.
  // The parent uses `key={request._id}` so this component remounts per-request,
  // which is also why `mode` doesn't need an effect to reset.
  const { data: fullRequest } = useBrandRequestDetail(request._id);
  const current = fullRequest ?? request;

  const [mode, setMode] = useState<Mode>("view");

  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-6 py-4 dark:border-gray-800">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Brand Request
          </p>
          <h4 className="mt-0.5 truncate text-base font-semibold text-gray-900 dark:text-white/90">
            {current.brandName}
          </h4>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:hover:bg-gray-700"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M6.04289 16.5413C5.65237 16.9318 5.65237 17.565 6.04289 17.9555C6.43342 18.346 7.06658 18.346 7.45711 17.9555L11.9987 13.4139L16.5408 17.956C16.9313 18.3466 17.5645 18.3466 17.955 17.956C18.3455 17.5655 18.3455 16.9323 17.955 16.5418L13.4129 11.9997L17.955 7.4576C18.3455 7.06707 18.3455 6.43391 17.955 6.04338C17.5645 5.65286 16.9313 5.65286 16.5408 6.04338L11.9987 10.5855L7.45711 6.0439C7.06658 5.65338 6.43342 5.65338 6.04289 6.0439C5.65237 6.43442 5.65237 7.06759 6.04289 7.45811L10.5845 11.9997L6.04289 16.5413Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>

      {mode === "view" && (
        <RequestSummary
          request={current}
          onApproveClick={() => setMode("approve")}
          onRejectClick={() => setMode("reject")}
        />
      )}

      {mode === "approve" && (
        <ApproveForm
          request={current}
          onCancel={() => setMode("view")}
          onResolved={onResolved}
        />
      )}

      {mode === "reject" && (
        <RejectForm
          request={current}
          onCancel={() => setMode("view")}
          onResolved={onResolved}
        />
      )}
    </div>
  );
}

function RequestSummary({
  request,
  onApproveClick,
  onRejectClick,
}: {
  request: BrandRequest;
  onApproveClick: () => void;
  onRejectClick: () => void;
}) {
  const isPending = request.status === "pending";
  const requesters = request.requestedBy ?? [];
  const products = request.productIds ?? [];

  return (
    <>
      <div className="px-6 pt-4">
        <BrandRequestStatusBadge status={request.status} />
      </div>

      <div className="px-6 pb-2 pt-3">
        <InfoRow
          label="Brand Name"
          value={
            <span className="font-semibold text-gray-800 dark:text-white/90">
              {request.brandName}
            </span>
          }
        />
        <InfoRow
          label="Slug"
          value={
            <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
              {request.slug ?? "—"}
            </span>
          }
        />
        <InfoRow
          label="Requested Categories"
          value={
            request.requestedCategoryIds.length > 0 ? (
              <div className="flex flex-col items-end gap-0.5">
                {request.requestedCategoryIds.slice(0, 3).map((cat) => (
                  <span
                    key={cat._id}
                    className="text-sm text-gray-800 dark:text-white/90"
                  >
                    {cat.path ?? cat.name}
                  </span>
                ))}
                {request.requestedCategoryIds.length > 3 && (
                  <span className="text-xs text-gray-400">
                    +{request.requestedCategoryIds.length - 3} lainnya
                  </span>
                )}
              </div>
            ) : (
              "—"
            )
          }
        />
        <InfoRow label="Requested By" value={`${requesters.length} seller(s)`} />
        <InfoRow label="Products Affected" value={products.length} />
        <InfoRow
          label="Notes"
          value={
            request.notes ? (
              <span className="whitespace-pre-wrap text-left">{request.notes}</span>
            ) : (
              "—"
            )
          }
        />
        <InfoRow label="Created" value={formatDateId(request.createdAt)} />
        {request.reviewedAt && (
          <InfoRow label="Reviewed" value={formatDateId(request.reviewedAt)} />
        )}
        {request.status === "rejected" && request.rejectionReason && (
          <InfoRow
            label="Rejection Reason"
            value={
              <span className="text-error-600 dark:text-error-400">
                {request.rejectionReason}
              </span>
            }
          />
        )}
        {request.status === "approved" && request.createdBrandId && (
          <InfoRow
            label="Created Brand"
            value={
              <span className="font-medium text-success-700 dark:text-success-400">
                {request.createdBrandId.name}
              </span>
            }
          />
        )}
      </div>

      {requesters.length > 0 && (
        <div className="mx-6 mb-3 mt-2 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
          <div className="border-b border-gray-100 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Requesters
          </div>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800/50">
            {requesters.slice(0, 5).map((seller) => {
              const display =
                [seller.firstName, seller.lastName].filter(Boolean).join(" ").trim() ||
                seller.username ||
                seller.email ||
                seller._id;
              return (
                <li
                  key={seller._id}
                  className="flex items-center justify-between gap-3 px-4 py-2 text-sm"
                >
                  <span className="truncate text-gray-700 dark:text-gray-200">
                    {display}
                  </span>
                  {seller.email && (
                    <span className="truncate text-xs text-gray-400">
                      {seller.email}
                    </span>
                  )}
                </li>
              );
            })}
            {requesters.length > 5 && (
              <li className="px-4 py-2 text-xs text-gray-400">
                +{requesters.length - 5} lainnya
              </li>
            )}
          </ul>
        </div>
      )}

      {products.length > 0 && (
        <div className="mx-6 mb-3 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
          <div className="border-b border-gray-100 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Affected Products
          </div>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800/50">
            {products.slice(0, 5).map((p) => (
              <li
                key={p._id}
                className="flex items-center gap-3 px-4 py-2 text-sm"
              >
                {p.media?.thumbnail ? (
                  <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800">
                    <Image
                      src={p.media.thumbnail}
                      alt={p.name}
                      fill
                      sizes="36px"
                      className="object-contain p-0.5"
                    />
                  </div>
                ) : (
                  <div className="h-9 w-9 shrink-0 rounded-md bg-gray-100 dark:bg-gray-800" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-gray-800 dark:text-gray-200">
                    {p.name}
                  </p>
                  {p.pricing?.basePrice != null && (
                    <p className="text-xs text-gray-400">
                      {formatRupiah(p.pricing.basePrice)}
                    </p>
                  )}
                </div>
              </li>
            ))}
            {products.length > 5 && (
              <li className="px-4 py-2 text-xs text-gray-400">
                +{products.length - 5} lainnya
              </li>
            )}
          </ul>
        </div>
      )}

      {isPending && (
        <div className="flex gap-3 px-6 py-5">
          <button
            type="button"
            onClick={onRejectClick}
            className="flex h-10 flex-1 items-center justify-center rounded-lg border border-error-200 bg-error-50 text-sm font-medium text-error-700 hover:bg-error-100 focus:outline-none focus:ring-4 focus:ring-error-500/10 dark:border-error-500/20 dark:bg-error-500/10 dark:text-error-400 dark:hover:bg-error-500/20"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={onApproveClick}
            className="flex h-10 flex-1 items-center justify-center rounded-lg bg-success-500 text-sm font-medium text-white hover:bg-success-600 focus:outline-none focus:ring-4 focus:ring-success-500/10"
          >
            Approve
          </button>
        </div>
      )}
    </>
  );
}

function ApproveForm({
  request,
  onCancel,
  onResolved,
}: {
  request: BrandRequest;
  onCancel: () => void;
  onResolved: () => void;
}) {
  const approve = useApproveBrandRequest();
  const { data: categories = [], isLoading: isLoadingCategories } =
    useFlatCategories();

  const defaultSlug = request.slug || generateSlug(request.brandName);
  const requestedIds = useMemo(
    () => request.requestedCategoryIds.map((c) => c._id),
    [request.requestedCategoryIds],
  );

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<ApproveFormValues>({
    resolver: zodResolver(approveSchema),
    defaultValues: {
      slug: defaultSlug,
      logoUrl: "",
      heroUrl: "",
      website: "",
      supportedCategoryIds: requestedIds,
    },
  });

  const onSubmit = async (values: ApproveFormValues) => {
    try {
      await approve.mutateAsync({
        id: request._id,
        payload: {
          slug: values.slug,
          logoUrl: values.logoUrl?.trim() || undefined,
          heroUrl: values.heroUrl?.trim() || undefined,
          website: values.website?.trim() || undefined,
          supportedCategoryIds: values.supportedCategoryIds,
        },
      });
      onResolved();
    } catch (err: unknown) {
      const status = getApiErrorStatus(err);
      const message = getApiErrorMessage(err, "Gagal approve brand request");
      if (status === 409 && /slug/i.test(message)) {
        setError("slug", { type: "server", message });
      } else {
        setError("root", { type: "server", message });
      }
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 px-6 pb-5 pt-4">
      <div>
        <h5 className="text-sm font-semibold text-gray-900 dark:text-white">
          Approve & create brand
        </h5>
        <p className="mt-0.5 text-xs text-gray-400">
          Brand baru akan dibuat dan semua produk yang menunggu akan otomatis
          tertaut ke brand ini.
        </p>
      </div>

      <Field label="Slug" required errorMessage={errors.slug?.message}>
        <input
          type="text"
          {...register("slug")}
          aria-invalid={!!errors.slug}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 font-mono text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
      </Field>

      <Field label="Logo URL" errorMessage={errors.logoUrl?.message}>
        <input
          type="url"
          placeholder="https://..."
          {...register("logoUrl")}
          aria-invalid={!!errors.logoUrl}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
      </Field>

      <Field label="Hero URL" errorMessage={errors.heroUrl?.message}>
        <input
          type="url"
          placeholder="https://..."
          {...register("heroUrl")}
          aria-invalid={!!errors.heroUrl}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
      </Field>

      <Field label="Website" errorMessage={errors.website?.message}>
        <input
          type="url"
          placeholder="https://..."
          {...register("website")}
          aria-invalid={!!errors.website}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
      </Field>

      <Field label="Supported Categories" errorMessage={errors.supportedCategoryIds?.message}>
        <Controller
          control={control}
          name="supportedCategoryIds"
          render={({ field }) => (
            <CategoryPicker
              categories={categories}
              selected={field.value}
              onChange={field.onChange}
              isLoading={isLoadingCategories}
              requestedIds={requestedIds}
              placeholder="Cari kategori yang akan didukung..."
            />
          )}
        />
      </Field>

      {errors.root?.message && (
        <p
          role="alert"
          className="rounded-lg bg-error-50 px-3 py-2 text-sm text-error-600 dark:bg-error-500/10 dark:text-error-400"
        >
          {errors.root.message}
        </p>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-10 flex-1 items-center justify-center rounded-lg bg-success-500 text-sm font-medium text-white hover:bg-success-600 focus:outline-none focus:ring-4 focus:ring-success-500/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Menyimpan..." : "Approve & create brand"}
        </button>
      </div>
    </form>
  );
}

function RejectForm({
  request,
  onCancel,
  onResolved,
}: {
  request: BrandRequest;
  onCancel: () => void;
  onResolved: () => void;
}) {
  const reject = useRejectBrandRequest();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<RejectFormValues>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: "" },
  });

  const onSubmit = async (values: RejectFormValues) => {
    try {
      await reject.mutateAsync({
        id: request._id,
        payload: { reason: values.reason },
      });
      onResolved();
    } catch (err: unknown) {
      setError("root", {
        type: "server",
        message: getApiErrorMessage(err, "Gagal reject brand request"),
      });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 px-6 pb-5 pt-4">
      <div>
        <h5 className="text-sm font-semibold text-gray-900 dark:text-white">
          Reject brand request
        </h5>
        <p className="mt-0.5 text-xs text-gray-400">
          Seller yang request akan diberi tahu beserta alasannya.
        </p>
      </div>

      <Field label="Alasan penolakan" required errorMessage={errors.reason?.message}>
        <textarea
          rows={4}
          {...register("reason")}
          aria-invalid={!!errors.reason}
          placeholder="Misal: brand sudah ada di sistem, dokumen tidak valid, dll."
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
      </Field>

      {errors.root?.message && (
        <p
          role="alert"
          className="rounded-lg bg-error-50 px-3 py-2 text-sm text-error-600 dark:bg-error-500/10 dark:text-error-400"
        >
          {errors.root.message}
        </p>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex h-10 flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-10 flex-1 items-center justify-center rounded-lg bg-error-500 text-sm font-medium text-white hover:bg-error-600 focus:outline-none focus:ring-4 focus:ring-error-500/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Menyimpan..." : "Reject request"}
        </button>
      </div>
    </form>
  );
}

interface FieldProps {
  label: string;
  required?: boolean;
  errorMessage?: string;
  children: React.ReactNode;
}

function Field({ label, required, errorMessage, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
        {label}
        {required && (
          <span className="ml-0.5 text-error-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {errorMessage && (
        <p role="alert" className="text-xs text-error-600 dark:text-error-400">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

