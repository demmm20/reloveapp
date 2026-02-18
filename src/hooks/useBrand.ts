// src/hooks/useBrand.ts
import { useEffect, useMemo, useState } from "react";
import { getBrand, getCategoryDoc } from "../lib/brandsApi";

export type Brand = {
  _id: string;
  name: string;
  slug: string;
  website?: string | null;
  logoUrl?: string | null;
  isActive?: boolean;
  supportedCategoryIds?: string[];
};

export type CategoryDoc = {
  _id: string;
  name: string;
  slug: string;
  depth: number;
  childCount: number;
  path?: string;
  ancestors?: Array<{ _id: string; name: string; slug: string }>;
};

const toKey = (id: unknown) => String(id ?? "");

export function useBrand(
  brandId: string | null,
  onError: (t: string, d?: string) => void
) {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [catCache, setCatCache] = useState<Record<string, CategoryDoc>>({});
  const [loadingBrand, setLoadingBrand] = useState(false);
  const [loadingCats, setLoadingCats] = useState(false);

  // 1) Fetch the brand when brandId changes
  useEffect(() => {
    setBrand(null);
    setCatCache({});
    if (!brandId) return;

    const ac = new AbortController();
    (async () => {
      setLoadingBrand(true);
      try {
        const b = (await getBrand(brandId)) as Brand;
        if (!ac.signal.aborted) setBrand(b);
      } catch (e: any) {
        if (!ac.signal.aborted)
          onError("Load brand failed", e?.message ?? String(e));
      } finally {
        if (!ac.signal.aborted) setLoadingBrand(false);
      }
    })();

    return () => ac.abort();
  }, [brandId, onError]);

  // 2) Fetch any missing category docs (no resetting state)
  useEffect(() => {
    const ids = (brand?.supportedCategoryIds ?? []).map(toKey);
    if (!ids.length) return;

    const missing = ids.filter((id) => !catCache[id]);
    if (!missing.length) return;

    const ac = new AbortController();
    (async () => {
      setLoadingCats(true);
      try {
        const settled = await Promise.allSettled(
          missing.map((id) => getCategoryDoc(id))
        );
        if (ac.signal.aborted) return;

        const okDocs = settled
          .map((res) => (res.status === "fulfilled" ? res.value : null))
          .filter(Boolean) as CategoryDoc[];

        const failedIds = settled
          .map((res, i) => (res.status === "rejected" ? missing[i] : null))
          .filter(Boolean) as string[];

        if (failedIds.length) {
          onError("Some categories failed to load", failedIds.join(", "));
        }

        setCatCache((prev) => {
          const next = { ...prev };
          okDocs.forEach((d) => (next[toKey(d._id)] = d));
          return next;
        });
      } catch (e: any) {
        if (!ac.signal.aborted)
          onError("Load categories failed", e?.message ?? String(e));
      } finally {
        if (!ac.signal.aborted) setLoadingCats(false);
      }
    })();

    return () => ac.abort();
  }, [brand?.supportedCategoryIds, catCache, onError]);

  const supportedCats = useMemo(() => {
    const ids = (brand?.supportedCategoryIds ?? []).map(toKey);
    return ids.map((id) => catCache[id]).filter(Boolean) as CategoryDoc[];
  }, [brand?.supportedCategoryIds, catCache]);

  return {
    brand,
    setBrand,
    supportedCats,
    catCache,
    setCatCache,
    loading: loadingBrand || loadingCats,
    loadingBrand,
    loadingCats,
  };
}
