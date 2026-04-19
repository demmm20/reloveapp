"use client";

/**
 * BannerFormPanel
 *
 * Self-contained slide-in panel for creating and editing banners.
 * Owns all form state: selected type, image URL, active toggle,
 * and field-level validation errors.
 *
 * Props contract (kept intentionally thin):
 *  - defaultType   : pre-select the type dropdown when adding
 *  - editingBanner : when defined, pre-fills all fields (edit mode)
 *  - onSubmit      : called with a ready-to-POST payload; parent fires the API mutation
 *  - isPending     : disables buttons while parent mutation is in flight
 *  - onClose       : closes the panel without saving
 *
 * NOTE: The backend has no image upload endpoint. Banners reference images by
 * URL (Cloudinary/CDN). Provide the full URL in the image field.
 */

import { useEffect, useState } from "react";

import Button from "@/components/ui/button/Button";
import Switch from "@/components/form/switch/Switch";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Banner, BannerType, CreateBannerPayload } from "@/service/bannerService";

// ─── Constants ─────────────────────────────────────────────────────────────────

const BANNER_TYPE_OPTIONS: { value: BannerType; label: string }[] = [
  { value: "hero", label: "Hero Banner" },
  { value: "promo_static", label: "Promo Static Banner" },
];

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
  const [imageUrl, setImageUrl] = useState<string>(editingBanner?.imageUrl ?? "");
  const [isActive, setIsActive] = useState<boolean>(editingBanner?.isActive ?? true);
  const [errors, setErrors] = useState<BannerFormErrors>({});

  // When the target banner changes (e.g. user picks a different row to edit),
  // reset all controlled state so the form reflects the new values.
  useEffect(() => {
    setSelectedType(editingBanner?.type ?? defaultType);
    setImageUrl(editingBanner?.imageUrl ?? "");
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
    if (!imageUrl.trim()) errs.imageUrl = "Image URL is required.";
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
      imageUrl: imageUrl.trim(),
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

            {/* Image URL */}
            <div>
              <Label htmlFor="imageUrl">
                Image URL <span className="text-red-500">*</span>
              </Label>
            <input
              id="imageUrl"
              name="imageUrl"
              type="url"
              placeholder="https://cdn.example.com/banner.jpg"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                if (errors.imageUrl) setErrors((p) => ({ ...p, imageUrl: undefined }));
              }}
              className={`h-11 w-full appearance-none rounded-lg border px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 ${errors.imageUrl ? "border-error-500 focus:border-error-300 focus:ring-error-500/20" : "border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700"}`}
            />
              {errors.imageUrl && (
                <p className="mt-1 text-xs text-red-500">{errors.imageUrl}</p>
              )}
              <p className="mt-1 text-xs text-gray-400">
                Paste a Cloudinary or CDN image URL directly.
              </p>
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

