import { useEffect, useMemo, useRef, useState } from "react";
import { httpGet } from "../../lib/http";
import type { CategoryDoc, CategorySearchResult } from "../../types/brand";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { getRoots, getAllCategories } from "../../lib/categoriesApi";

type RootItem = {
  _id: string;
  name: string;
  slug: string;
  depth: number;
  sort: number | null;
  childCount: number;
  hasChildren: boolean;
};

export default function CategorySearchBox({
  onPick,
  onError,
  minChars = 2,
  showAllWhenEmpty = true,
}: {
  onPick: (item: CategorySearchResult) => void;
  onError: (title: string, desc?: string) => void;
  minChars?: number;
  showAllWhenEmpty?: boolean;
}) {
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q, 300);

  const [roots, setRoots] = useState<RootItem[]>([]);
  const [rootsLoading, setRootsLoading] = useState(false);
  const [rootId, setRootId] = useState<string>("__ALL__");
  const [leafOnly, setLeafOnly] = useState(false);

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<CategorySearchResult[]>([]);

  // keep a stable ref to onError so our "load once" effect doesn't loop
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // Load roots ONCE with deduped API
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setRootsLoading(true);
        const r = await getRoots();
        if (!alive) return;
        setRoots(r || []);
      } catch (e: any) {
        onErrorRef.current("Load roots failed", e?.message ?? String(e));
      } finally {
        if (alive) setRootsLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
    // intentionally empty deps: run once
  }, []);

  const selectedRoot = useMemo(
    () => roots.find((r) => r._id === rootId),
    [roots, rootId]
  );

  useEffect(() => {
    let alive = true;

    const mapDocsToResults = (docs: CategoryDoc[]): CategorySearchResult[] =>
      (docs ?? []).map((d) => ({
        _id: d._id,
        name: d.name,
        slug: d.slug,
        depth: d.depth,
        sort: null,
        childCount: d.childCount ?? 0,
        hasChildren: (d.childCount ?? 0) > 0,
        breadcrumb: (d.ancestors?.length
          ? [...d.ancestors.map((a) => a.name), d.name]
          : [d.name]
        ).join(" → "),
        fullPath: d.path ?? "",
        ancestors:
          d.ancestors?.map((a) => ({
            _id: a._id,
            name: a.name,
            slug: a.slug,
          })) ?? [],
      }));

    const run = async () => {
      try {
        setLoading(true);

        // With a query -> use search-with-path (optionally constrained)
        if (dq.trim().length >= minChars) {
          const params = new URLSearchParams({ name: dq.trim() });
          if (rootId !== "__ALL__") params.set("parentId", rootId);
          const results = await httpGet<CategorySearchResult[]>(
            `/categories/seller/search-with-path?${params.toString()}`
          );
          if (!alive) return;
          setItems(results ?? []);
          return;
        }

        // No/min query
        if (rootId === "__ALL__") {
          if (showAllWhenEmpty) {
            const docs = await getAllCategories(); // cached
            if (!alive) return;
            setItems(mapDocsToResults(docs as CategoryDoc[]));
          } else {
            setItems([]);
          }
          return;
        }

        if (leafOnly) {
          // Filter leaves under this root from cached admin list
          const docs = (await getAllCategories()) as CategoryDoc[];
          if (!alive) return;
          const leaves = (docs ?? [])
            .filter(
              (d) =>
                (d.childCount ?? 0) === 0 &&
                (d.ancestors ?? []).some((a) => a._id === rootId)
            )
            .slice(0, 500);
          setItems(mapDocsToResults(leaves));
          return;
        }

        // Default: immediate children (use Accordion for deeper)
        const children = await httpGet<RootItem[]>(
          `/categories/seller/${rootId}/children`
        );
        if (!alive) return;

        const root = selectedRoot;
        const mapped: CategorySearchResult[] = (children ?? []).map((c) => ({
          _id: c._id,
          name: c.name,
          slug: c.slug,
          depth: c.depth,
          sort: c.sort ?? null,
          childCount: c.childCount ?? 0,
          hasChildren: (c.childCount ?? 0) > 0,
          breadcrumb: root ? `${root.name} → ${c.name}` : c.name,
          fullPath: root ? `${root.slug}/${c.slug}` : c.slug,
          ancestors: root
            ? [{ _id: root._id, name: root.name, slug: root.slug }]
            : [],
        }));

        setItems(mapped);
      } catch (e: any) {
        onErrorRef.current("Search categories failed", e?.message ?? String(e));
      } finally {
        if (alive) setLoading(false);
      }
    };

    run();
    return () => {
      alive = false;
    };
  }, [dq, minChars, showAllWhenEmpty, rootId, selectedRoot, leafOnly]);

  useEffect(() => {
    if (rootId === "__ALL__") setLeafOnly(false);
  }, [rootId]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 items-center">
        <label className="text-xs text-slate-600 dark:text-slate-300">
          Root:
        </label>
        <select
          value={rootId}
          onChange={(e) => setRootId(e.target.value)}
          className="text-sm rounded-md border border-slate-300 px-2 py-1.5 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 dark:border-gray-700"
        >
          <option value="__ALL__" disabled={rootsLoading}>
            All roots
          </option>
          {roots.map((r) => (
            <option key={r._id} value={r._id}>
              {r.name}
            </option>
          ))}
        </select>

        <label className="text-xs inline-flex items-center gap-2 ml-1">
          <input
            type="checkbox"
            className="h-4 w-4 accent-blue-600"
            checked={leafOnly}
            onChange={(e) => setLeafOnly(e.target.checked)}
            disabled={rootId === "__ALL__"}
          />
          Leaf nodes under root
        </label>

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name…"
          className="dark:bg-dark-900 shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 dark:focus:border-brand-800 h-11 w-full rounded-lg border border-gray-300 bg-transparent py-2.5 px-3.5 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30"
        />
      </div>

      <div className="mt-1 border rounded-xl border-slate-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="h-[300px] overflow-y-auto p-2">
          {loading && (
            <div className="text-sm text-slate-500 p-2">Searching…</div>
          )}
          {!loading && items.length === 0 && (
            <div className="text-sm text-slate-500 p-2">
              No categories
              {rootId !== "__ALL__"
                ? leafOnly
                  ? " (no leaves under this root)"
                  : " under this root"
                : ""}
              .
            </div>
          )}
          <div className="space-y-1">
            {items.map((it) => (
              <button
                key={it._id}
                type="button" // ✅ prevents form submit
                onClick={(e) => {
                  // ✅ block default just in case
                  e.preventDefault();
                  e.stopPropagation();
                  onPick(it);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/10"
                title="Add this category"
              >
                <div className="text-sm font-medium text-slate-900 dark:text-white/90">
                  {it.breadcrumb}
                </div>
                <div className="text-xs text-slate-500">{it.fullPath}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
