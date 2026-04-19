"use client";

/**
 * BannerFormPanel
 *
 * Self-contained slide-in panel for creating and editing banners.
 * Owns all form state: selected type, uploaded image URL, active toggle,
 * and field-level validation errors.
 *
 * Props contract (kept intentionally thin):
 *  - defaultType   : pre-select the type dropdown when adding
 *  - editingBanner : when defined, pre-fills all fields (edit mode)
 *  - onSubmit      : called with a ready-to-POST payload; parent fires the API mutation
 *  - isPending     : disables buttons while parent mutation is in flight
 *  - onClose       : closes the panel without saving
 */

import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

import Button from "@/components/ui/button/Button";
import Switch from "@/components/form/switch/Switch";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Banner, BannerType, CreateBannerPayload, bannerService } from "@/service/bannerService";
import { devConsole } from "@/utils/devConsole";

// ─── Constants ─────────────────────────────────────────────────────────────────

const BANNER_TYPE_OPTIONS: { value: BannerType; label: string }[] = [
  { value: "hero", label: "Hero Banner" },
  { value: "promo_static", label: "Promo Static Banner" },
];

// ─── ImageUploadField ──────────────────────────────────────────────────────────
// Handles the full upload lifecycle:
//   1. User picks file → instant local blob preview (no latency)
//   2. File POSTs to /banners/admin/upload → Cloudinary
//   3. Preview swaps to the returned CDN URL
//   4. Parent receives the CDN URL via onUploadComplete

interface ImageUploadFieldProps {
  currentUrl?: string;
  onUploadComplete: (url: string) => void;
  error?: string;
}

function ImageUploadField({ currentUrl, onUploadComplete, error }: ImageUploadFieldProps) {
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync preview when switching between edit targets
  useEffect(() => {
    setPreview(currentUrl ?? null);
  }, [currentUrl]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show local blob preview immediately for responsiveness
    const blobUrl = URL.createObjectURL(file);
    setPreview(blobUrl);
    setUploadError(null);
    setIsUploading(true);

    try {
      const { imageUrl } = await bannerService.uploadImage(file);
      onUploadComplete(imageUrl);
      // Replace blob URL with final CDN URL and revoke the blob
      URL.revokeObjectURL(blobUrl);
      setPreview(imageUrl);
    } catch (err: unknown) {
      devConsole.error("[BannerFormPanel] uploadImage failed:", err);
      const msg =
        err instanceof Error ? err.message : "Upload failed. Please try again.";
      setUploadError(msg);
      setPreview(null);
      URL.revokeObjectURL(blobUrl);
    } finally {
      setIsUploading(false);
      // Reset so the same file can be re-selected
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleClear() {
    setPreview(null);
    onUploadComplete("");
    if (inputRef.current) inputRef.current.value = "";
  }

  const displayError = error ?? uploadError;

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        id="banner-image-upload"
        onChange={handleFileChange}
        disabled={isUploading}
      />

      {preview ? (
        <div>
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
            {/* Use a plain <img> here — this is an admin upload preview, not a
                consumer page. next/image would require whitelisting every
                Cloudinary URL pattern, adding maintenance burden for zero benefit. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Banner preview" className="h-40 w-full object-cover" />
          </div>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
              className="flex-1 rounded-lg border border-gray-300 bg-white py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              {isUploading ? "Uploading…" : "Replace image"}
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={isUploading}
              aria-label="Remove image"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-500 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-red-500/10"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor="banner-image-upload"
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-8 transition ${
            displayError
              ? "border-red-400 bg-red-50 dark:bg-red-500/5"
              : "border-gray-300 bg-gray-50 hover:border-brand-400 hover:bg-brand-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-brand-500"
          } ${isUploading ? "pointer-events-none opacity-60" : ""}`}
        >
          <ImagePlus size={28} className={displayError ? "text-red-400" : "text-gray-400"} />
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {isUploading ? "Uploading…" : "Click to upload banner image"}
          </span>
          <span className="text-xs text-gray-400">JPG, PNG, WebP</span>
        </label>
      )}

      {displayError && <p className="mt-1.5 text-xs text-red-500">{displayError}</p>}
    </div>
  );
}

// ─── BannerFormPanel (exported) ────────────────────────────────────────────────

interface BannerFormErrors {
  type?: string;
  imageUrl?: string;
}

export interface BannerFormPanelProps {
  isOpen: boolean;
  defaultType: BannerType;
  editingBanner?: Banner | null;
  onSubmit: (payload: CreateBannerPayload) => void;
  isPending: boolean;
  onClose: () => void;
}

export default function BannerFormPanel({
  isOpen,
  defaultType,
  editingBanner,
  onSubmit,
  isPending,
  onClose,
}: BannerFormPanelProps) {
  const [selectedType, setSelectedType] = useState<BannerType>(
    editingBanner?.type ?? defaultType,
  );
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>(
    editingBanner?.imageUrl ?? "",
  );
  const [isActive, setIsActive] = useState<boolean>(editingBanner?.isActive ?? true);
  const [errors, setErrors] = useState<BannerFormErrors>({});

  // When the target banner changes (e.g. user picks a different row to edit),
  // reset all controlled state so the form reflects the new values.
  useEffect(() => {
    setSelectedType(editingBanner?.type ?? defaultType);
    setUploadedImageUrl(editingBanner?.imageUrl ?? "");
    setIsActive(editingBanner?.isActive ?? true);
    setErrors({});
  }, [editingBanner, defaultType]);

  // ── Derived ──────────────────────────────────────────────────────────────
  const isEditMode = editingBanner != null;
  const title = isEditMode
    ? "Edit Banner"
    : defaultType === "hero"
      ? "Add Hero Banner"
      : "Add Promo Banner";

  // ── Handlers ─────────────────────────────────────────────────────────────

  function validate(): BannerFormErrors {
    const errs: BannerFormErrors = {};
    if (!selectedType) errs.type = "Banner type is required.";
    if (!uploadedImageUrl) errs.imageUrl = "Please upload a banner image.";
    return errs;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const fd = new FormData(e.currentTarget);
    onSubmit({
      type: selectedType,
      imageUrl: uploadedImageUrl,
      title: (fd.get("title") as string).trim() || undefined,
      route: (fd.get("route") as string).trim() || undefined,
      order: Number(fd.get("order")) || 0,
      isActive,
    });
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Backdrop — must sit above the sticky header (z-99999) */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[100000] bg-gray-400/50 backdrop-blur-[8px]"
          onClick={onClose}
        />
      )}

      {/* Slide-in panel */}
      <div
        className={`fixed right-0 top-0 z-[100001] h-full w-full max-w-[480px] bg-white shadow-2xl transition-transform duration-300 ease-in-out dark:bg-gray-900 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Panel header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Scrollable form body */}
        <div className="h-[calc(100%-65px)] overflow-y-auto px-6 py-5">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

            {/* Banner type */}
            <div>
              <Label htmlFor="bannerType">
                Banner Type <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <select
                  id="bannerType"
                  name="bannerType"
                  value={selectedType}
                  onChange={(e) => {
                    setSelectedType(e.target.value as BannerType);
                    if (errors.type) setErrors((p) => ({ ...p, type: undefined }));
                  }}
                  className={`h-11 w-full appearance-none rounded-lg border bg-transparent px-4 py-2.5 text-sm shadow-theme-xs focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 ${
                    errors.type
                      ? "border-error-500 focus:border-error-300 focus:ring-error-500/20"
                      : "border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700"
                  }`}
                >
                  {BANNER_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
              {errors.type && <p className="mt-1 text-xs text-red-500">{errors.type}</p>}
            </div>

            {/* Image upload */}
            <div>
              <Label>
                Banner Image <span className="text-red-500">*</span>
              </Label>
              <ImageUploadField
                currentUrl={editingBanner?.imageUrl}
                onUploadComplete={(url) => {
                  setUploadedImageUrl(url);
                  if (url && errors.imageUrl) setErrors((p) => ({ ...p, imageUrl: undefined }));
                }}
                error={errors.imageUrl}
              />
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="title">Title (optional)</Label>
              <Input
                id="title"
                name="title"
                type="text"
                placeholder="Sale up to 70%"
                defaultValue={editingBanner?.title ?? ""}
              />
            </div>

            {/* Route / Link */}
            <div>
              <Label htmlFor="route">Link / Route (optional)</Label>
              <Input
                id="route"
                name="route"
                type="text"
                placeholder="VoucherPromo or https://..."
                defaultValue={editingBanner?.route ?? ""}
              />
              <p className="mt-1 text-xs text-gray-400">
                React Native route name (e.g. VoucherPromo) or a URL.
              </p>
            </div>

            {/* Order index */}
            <div>
              <Label htmlFor="order">Order Index</Label>
              <Input
                id="order"
                name="order"
                type="number"
                defaultValue={String(editingBanner?.order ?? 0)}
                min="0"
              />
            </div>

            {/* Active toggle */}
            <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 dark:border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Show this banner to users</p>
              </div>
              <Switch defaultChecked={editingBanner?.isActive ?? true} onChange={setIsActive} />
            </div>

            {/* Form actions */}
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="w-full" type="button" onClick={onClose} disabled={isPending}>
                Cancel
              </Button>
              <Button className="w-full" disabled={isPending}>
                {isPending ? "Saving…" : "Save Banner"}
              </Button>
            </div>

          </form>
        </div>
      </div>
    </>
  );
}
