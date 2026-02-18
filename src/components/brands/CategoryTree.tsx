import { useEffect, useMemo, useRef, useState, ReactNode } from "react";
import {
  getRoots,
  getChildren,
  BasicNode as NodeItem,
} from "../../lib/categoriesApi";

type Anc = { _id: string; name: string; slug: string };
const ROOT_KEY = "__ROOT__";

export type CategoryTreeProps = {
  className?: string;
  height?: number;
  accordionMode?: boolean; // collapse siblings at same level
  expandOnRowClick?: boolean;
  expandOnAction?: boolean; // expand node after clicking a custom action

  /** Render your own right-side actions per row (e.g., Add / Edit / ...). */
  renderActions?: (args: {
    node: NodeItem;
    ancestors: Anc[];
    isExpanded: boolean;
    loading: boolean;
    expand: () => Promise<void>;
  }) => ReactNode;

  /** Error handler */
  onError: (title: string, desc?: string) => void;
};

export default function CategoryTree({
  className = "",
  height = 360,
  accordionMode = true,
  expandOnRowClick = true,
  expandOnAction = true,
  renderActions,
  onError,
}: CategoryTreeProps) {
  const [cache, setCache] = useState<Record<string, NodeItem[]>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const roots = useMemo(() => cache[ROOT_KEY] ?? [], [cache]);

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // Load roots once
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading((s) => ({ ...s, [ROOT_KEY]: true }));
        const r = await getRoots();
        if (!alive) return;
        setCache((c) => ({ ...c, [ROOT_KEY]: r || [] }));
      } catch (e: any) {
        onErrorRef.current("Load roots failed", e?.message ?? String(e));
      } finally {
        if (alive) setLoading((s) => ({ ...s, [ROOT_KEY]: false }));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const collapseSiblings = (parentKey: string, keepChildId: string) => {
    if (!accordionMode) return;
    const siblings = cache[parentKey] ?? [];
    if (!siblings.length) return;
    setExpanded((prev) => {
      const next = { ...prev };
      for (const s of siblings) if (s._id !== keepChildId) next[s._id] = false;
      return next;
    });
  };

  const fetchChildren = async (parentId: string) => {
    try {
      setLoading((s) => ({ ...s, [parentId]: true }));
      const kids = await getChildren(parentId);
      setCache((c) => ({ ...c, [parentId]: kids || [] }));
    } catch (e: any) {
      onErrorRef.current("Load children failed", e?.message ?? String(e));
    } finally {
      setLoading((s) => ({ ...s, [parentId]: false }));
    }
  };

  const ensureExpanded = async (node: NodeItem, parentKey: string) => {
    setExpanded((m) => ({ ...m, [node._id]: true }));
    collapseSiblings(parentKey, node._id);
    if (cache[node._id] === undefined) await fetchChildren(node._id);
  };

  const toggle = async (node: NodeItem, parentKey: string) => {
    const willOpen = !expanded[node._id];
    setExpanded((m) => ({ ...m, [node._id]: willOpen }));
    if (willOpen) {
      collapseSiblings(parentKey, node._id);
      if (cache[node._id] === undefined) await fetchChildren(node._id);
    }
  };

  const Row = ({
    node,
    ancestors,
    level,
  }: {
    node: NodeItem;
    ancestors: Anc[];
    level: number;
  }) => {
    const parentKey = ancestors.length
      ? ancestors[ancestors.length - 1]._id
      : ROOT_KEY;
    const isExpanded = !!expanded[node._id];
    const known = cache[node._id];
    const hasLoaded = known !== undefined;
    const knownEmpty = hasLoaded && known.length === 0;

    const icon = loading[node._id]
      ? "⏳"
      : isExpanded
      ? "▾"
      : knownEmpty
      ? "•"
      : "▸";
    const leftPad = Math.min(level * 16, 64);

    const expand = async () => ensureExpanded(node, parentKey);

    return (
      <div className="w-full">
        <div
          className="flex items-center gap-2 px-2 py-1.5 border-b border-slate-200 dark:border-gray-800"
          style={{ paddingLeft: 8 + leftPad }}
        >
          <button
            type="button"
            aria-label={isExpanded ? "Collapse" : "Expand"}
            onClick={() => toggle(node, parentKey)}
            className="h-6 w-6 grid place-items-center rounded hover:bg-slate-100 dark:hover:bg-white/10"
          >
            {icon}
          </button>

          <button
            type="button"
            className="flex-1 truncate text-left text-sm hover:bg-slate-50/60 dark:hover:bg-white/5 rounded px-1 py-0.5"
            onClick={() => expandOnRowClick && expand()}
            title="Show children"
          >
            <span className="font-medium">{node.name}</span>
            <span className="ml-2 text-xs text-slate-500">/{node.slug}</span>
          </button>

          {/* Slot for context-specific actions */}
          {renderActions?.({
            node,
            ancestors,
            isExpanded,
            loading: !!loading[node._id],
            expand: async () => {
              if (expandOnAction) await expand();
            },
          })}
        </div>

        {isExpanded && (
          <div>
            {loading[node._id] && (
              <div
                className="px-4 py-2 text-xs text-slate-500"
                style={{ paddingLeft: 8 + leftPad + 24 }}
              >
                Loading…
              </div>
            )}
            {!loading[node._id] && knownEmpty && (
              <div
                className="px-4 py-2 text-xs text-slate-500"
                style={{ paddingLeft: 8 + leftPad + 24 }}
              >
                No children.
              </div>
            )}
            {(known ?? []).map((child) => (
              <Row
                key={child._id}
                node={child}
                level={level + 1}
                ancestors={[
                  ...ancestors,
                  { _id: node._id, name: node.name, slug: node.slug },
                ]}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`border rounded-xl border-slate-200 dark:border-gray-800 bg-white dark:bg-white/[0.03] ${className}`}
      style={{ maxHeight: height, overflowY: "auto" }}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-gray-800">
        <div className="text-sm font-medium">Browse categories</div>
        {loading[ROOT_KEY] && (
          <div className="text-xs text-slate-500">Loading roots…</div>
        )}
      </div>

      <div>
        {(roots ?? []).map((r) => (
          <Row key={r._id} node={r} level={0} ancestors={[]} />
        ))}
        {!loading[ROOT_KEY] && roots.length === 0 && (
          <div className="px-3 py-2 text-sm text-slate-500">No roots.</div>
        )}
      </div>
    </div>
  );
}
