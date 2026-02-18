import { useState } from "react";
import { httpPost } from "../../lib/http";
import type { Brand } from "../../types/brand";
import Button from "../ui/button/Button";

export function CreateBrandDialog({
  open,
  onClose,
  onError,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onError: (title: string, desc?: string) => void;
  onCreated: (created: Brand) => void;
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [website, setWebsite] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const submit = async () => {
    try {
      setBusy(true);
      const payload: any = { name: name.trim() };
      if (slug.trim()) payload.slug = slug.trim();
      if (website.trim()) payload.website = website.trim();
      if (logoUrl.trim()) payload.logoUrl = logoUrl.trim();

      const created = await httpPost<Brand>("/brands/admin", payload);
      onCreated(created);
      onClose();
    } catch (e: any) {
      onError("Create brand failed", e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/30 p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-xl dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="text-base font-medium mb-4">New Brand</div>

        <div className="space-y-3">
          <label className="block">
            <div className="text-xs text-slate-600 mb-1">Name *</div>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 dark:border-gray-700"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setName(e.target.value)
              }
              placeholder="Acme Co."
            />
          </label>
          <label className="block">
            <div className="text-xs text-slate-600 mb-1">Slug (optional)</div>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 dark:border-gray-700"
              value={slug}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSlug(e.target.value)
              }
              placeholder="acme-co"
            />
          </label>
          <label className="block">
            <div className="text-xs text-slate-600 mb-1">
              Website (optional)
            </div>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 dark:border-gray-700"
              value={website}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setWebsite(e.target.value)
              }
              placeholder="https://example.com"
            />
          </label>
          <label className="block">
            <div className="text-xs text-slate-600 mb-1">
              Logo URL (optional)
            </div>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 dark:border-gray-700"
              value={logoUrl}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setLogoUrl(e.target.value)
              }
              placeholder="https://cdn.site/logo.png"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={submit}
            disabled={busy || !name.trim()}
          >
            {busy ? "Creating…" : "Create"}
          </Button>
        </div>
      </div>
    </div>
  );
}
export default CreateBrandDialog;
