"use client";

import { useEffect, useRef, useState } from "react";

import Button from "@/components/ui/button/Button";
import Switch from "@/components/form/switch/Switch";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Banner, BannerType, CreateBannerPayload, bannerService } from "@/service/bannerService";

// ─── Constants ─────────────────────────────────────────────────────────────────

const BANNER_TYPE_OPTIONS: { value: BannerType; label: string }[] = [
  { value: "hero", label: "Hero Banner" },
  { value: "promo_static", label: "Promo Static Banner" },
];

// ─── BannerFormPanel (exported) ────────────────────────────────────────────────

interface BannerFormErrors {
  type?: string;
  image?: string;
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
  const [imageUrl, setImageUrl] = useState<string>(editingBanner?.imageUrl ?? "");
  const [previewUrl, setPreviewUrl] = useState<string>(editingBanner?.imageUrl ?? "");
  const [isUploading, setIsUploading] = useState(false);
  const [isActive, setIsActive] = useState<boolean>(editingBanner?.isActive ?? true);
  const [errors, setErrors] = useState<BannerFormErrors>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedType(editingBanner?.type ?? defaultType);
    setImageUrl(editingBanner?.imageUrl ?? "");
    setPreviewUrl(editingBanner?.imageUrl ?? "");
    setIsUploading(false);
    setErrors({});
  }, [editingBanner, defaultType]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((p) => ({ ...p, image: undefined }));
    setIsUploading(true);
    try {
      const url = await bannerService.uploadImage(file);
      setImageUrl(url);
    } catch {
      setErrors((p) => ({ ...p, image: "Upload failed. Please try again." }));
      setImageUrl("");
      setPreviewUrl(editingBanner?.imageUrl ?? "");
    } finally {
      setIsUploading(false);
    }
  }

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
    if (!imageUrl) errs.image = "Please upload an image.";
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
      imageUrl,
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

              {/* Preview */}
              {previewUrl && (
                <div className="mb-2 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previewUrl} alt="Banner preview" className="max-h-40 w-full object-cover" />
                </div>
              )}

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className={`flex h-11 w-full items-center justify-center gap-2 rounded-lg border px-4 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.image
                    ? "border-error-500 text-red-500"
                    : "border-gray-300 text-gray-600 hover:border-brand-400 hover:text-brand-600 dark:border-gray-700 dark:text-gray-300"
                }`}
              >
                {isUploading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Uploading…
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {previewUrl ? "Change Image" : "Upload Image"}
                  </>
                )}
              </button>

              {errors.image && <p className="mt-1 text-xs text-red-500">{errors.image}</p>}
              <p className="mt-1 text-xs text-gray-400">JPG, PNG, WebP — max 10 MB. Uploaded to Cloudinary.</p>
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
              <Button variant="outline" className="w-full" type="button" onClick={onClose} disabled={isPending || isUploading}>
                Cancel
              </Button>
              <Button className="w-full" disabled={isPending || isUploading}>
                {isPending ? "Saving…" : isUploading ? "Uploading…" : "Save Banner"}
              </Button>
            </div>

          </form>
        </div>
      </div>
    </>
  );
}

