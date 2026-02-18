import { useCallback, useMemo, useState } from "react";
import { addBrandCategories, removeBrandCategories } from "../lib/brandsApi";
import type { Brand, CategoryDoc } from "./useBrand";

type SearchResult = {
  _id: string;
  name: string;
  slug: string;
  depth: number;
  childCount: number;
  fullPath: string;
  ancestors: Array<{ _id: string; name: string; slug: string }>;
  breadcrumb: string;
};

type AddResp = {
  brand?: Brand;
  added?: string[];
  skipped?: string[];
  invalid?: string[];
};

type RemoveResp = {
  brand?: Brand;
  removed?: string[];
  notFound?: string[];
  invalid?: string[];
};

function isLeafLike(x?: { childCount?: number | null }) {
  return (x?.childCount ?? 0) === 0;
}

export function useBrandCategoryEdits(
  brand: Brand | null,
  setBrand: React.Dispatch<React.SetStateAction<Brand | null>>,
  setCatCache: React.Dispatch<React.SetStateAction<Record<string, CategoryDoc>>>,
  onInfo: (t: string, d?: string) => void,
  onError: (t: string, d?: string) => void,
  onUpdated?: () => void
) {
  const [pendingAdd, setPendingAdd] = useState<Record<string, SearchResult>>({});
  const [selectedRemove, setSelectedRemove] = useState<Record<string, boolean>>(
    {}
  );
  const [removing, setRemoving] = useState(false);

  const supportedIds = brand?.supportedCategoryIds ?? [];
  const allVisibleIds = useMemo(() => supportedIds.slice(), [supportedIds]);

  /** ========= ADD FLOW (LEAF-ONLY) ========= */

  const pickCategory = useCallback(
    (r: SearchResult) => {
      // 🚫 Block parents: only leaves can be added
      if (!isLeafLike(r)) {
        onInfo("Pick a leaf only", r.breadcrumb || r.name);
        return;
      }
      if (supportedIds.includes(r._id)) {
        onInfo("Already supported", r.breadcrumb);
        return;
      }
      if (pendingAdd[r._id]) {
        onInfo("Already selected", r.breadcrumb);
        return;
      }
      setPendingAdd((prev) => ({ ...prev, [r._id]: r }));
    },
    [supportedIds, pendingAdd, onInfo]
  );

  const removeFromPending = useCallback((id: string) => {
    setPendingAdd((p) => {
      const n = { ...p };
      delete n[id];
      return n;
    });
  }, []);

  const addPendingNow = useCallback(async () => {
    if (!brand) return;
    const allIds = Object.keys(pendingAdd);
    if (!allIds.length) return;

    // 🔒 Safety net: only send leaf IDs to API
    const leafIds = allIds.filter((id) => isLeafLike(pendingAdd[id]));
    const skipped = allIds.filter((id) => !isLeafLike(pendingAdd[id]));

    if (!leafIds.length) {
      onInfo("No leaf selected", "Only leaf categories can be added.");
      return;
    }

    try {
      const resp = (await addBrandCategories(brand._id, leafIds)) as AddResp;

      setBrand((prev) => {
        const base = resp.brand ?? prev;
        if (!base) return prev;
        const cur = new Set(base.supportedCategoryIds ?? []);
        (resp.added?.length ? resp.added : leafIds).forEach((id: string) =>
          cur.add(id)
        );
        return { ...base, supportedCategoryIds: Array.from(cur) };
      });

      // ✅ Cache minimal CategoryDoc for the added leaves
      setCatCache((prev) => {
        const next = { ...prev };
        leafIds.forEach((id) => {
          const r = pendingAdd[id];
          if (!r) return;
          const doc: CategoryDoc = {
            _id: r._id,
            name: r.name,
            slug: r.slug,
            depth: r.depth,
            childCount: r.childCount,
            path: r.fullPath,
            ancestors: r.ancestors,
          };
          next[r._id] = doc;
        });
        return next;
      });

      setPendingAdd({});
      const addedCount = resp.added?.length ?? leafIds.length;
      const extraNote =
        skipped.length > 0
          ? ` (${skipped.length} parent categor${skipped.length > 1 ? "ies" : "y"} ignored)`
          : "";
      onInfo(`Added ${addedCount} categorie${addedCount > 1 ? "s" : ""}${extraNote}`);
      onUpdated?.();
    } catch (e: any) {
      onError("Add failed", e?.message ?? String(e));
    }
  }, [brand, pendingAdd, onInfo, onError, onUpdated, setBrand, setCatCache]);

  /** ========= REMOVE FLOW (unchanged) ========= */

  const selectAllVisible = useCallback(() => {
    setSelectedRemove((prev) => {
      const next = { ...prev };
      allVisibleIds.forEach((id: string) => (next[id] = true));
      return next;
    });
  }, [allVisibleIds]);

  const clearSelection = useCallback(() => setSelectedRemove({}), []);

  const removeSelectedNow = useCallback(async () => {
    if (!brand) return;
    const ids = Object.keys(selectedRemove).filter((id) => selectedRemove[id]);
    if (!ids.length) return;

    try {
      setRemoving(true);
      const resp = (await removeBrandCategories(
        brand._id,
        ids
      )) as RemoveResp;

      setBrand((prev) => {
        const base = resp.brand ?? prev;
        if (!base) return prev;
        const cur = new Set(base.supportedCategoryIds ?? []);
        ids.forEach((id: string) => cur.delete(id));
        return { ...base, supportedCategoryIds: Array.from(cur) };
      });

      setSelectedRemove({});
      onInfo(`Removed ${resp.removed?.length ?? ids.length} categories`);
      onUpdated?.();
    } catch (e: any) {
      onError("Remove failed", e?.message ?? String(e));
    } finally {
      setRemoving(false);
    }
  }, [brand, selectedRemove, onInfo, onError, onUpdated, setBrand]);

  return {
    pendingAdd,
    selectedRemove,
    removing,
    allVisibleIds,
    pickCategory,        // ⬅️ now leaf-only
    removeFromPending,
    addPendingNow,       // ⬅️ re-checks leaf-only
    selectAllVisible,
    clearSelection,
    removeSelectedNow,
    setSelectedRemove,
  };
}

export default useBrandCategoryEdits;
