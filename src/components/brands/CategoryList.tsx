// =========================
// components/categories/CategoryList.tsx
// =========================
import clsx from "clsx";
import type { CategoryDoc } from "../../lib/categoriesApi";

function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-3 py-2">
      <div className="h-6 w-6 rounded bg-slate-200 animate-pulse" />
      <div className="flex-1 space-y-1">
        <div className="h-3 w-48 rounded bg-slate-200 animate-pulse" />
        <div className="h-2.5 w-28 rounded bg-slate-200 animate-pulse" />
      </div>
    </div>
  );
}

function DepthDot({ depth }: { depth: number }) {
  return (
    <span
      className="inline-block h-2 w-2 rounded-full bg-slate-400/80"
      style={{ marginLeft: Math.max(0, depth) * 8 }}
      aria-hidden
    />
  );
}

export type CategoryListProps = {
  items: (CategoryDoc & {
    breadcrumb?: string;
    depth?: number;
    childCount?: number;
    ancestors?: Array<{ name: string }>; // partial
    path?: string;
  })[];
  loading: boolean;
  selectedId?: string | null;
  onSelect: (id: string) => void;
  onEdit: (cat: CategoryDoc) => void;
};

export default function CategoryList({
  items,
  loading,
  selectedId,
  onSelect,
  onEdit,
}: CategoryListProps) {
  return (
    <div className="h-[58vh] overflow-y-auto pr-1 space-y-1">
      {loading &&
        Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}

      {!loading && items.length === 0 && (
        <div className="text-sm text-slate-500 p-3">
          No categories found. Try adjusting filters.
        </div>
      )}

      {items.map((c) => {
        const crumb =
          c.breadcrumb ??
          (c.ancestors?.length
            ? [...c.ancestors.map((a) => a.name), c.name].join(" → ")
            : (c as any).path
            ? (c as any).path.split("/").join(" → ")
            : c.name);

        return (
          <button
            key={c._id}
            onClick={() => onSelect(c._id)}
            title={crumb}
            className={clsx(
              "w-full text-left rounded-xl border transition group",
              "border-slate-200 bg-white hover:bg-slate-50/60 px-3 py-2",
              "dark:border-gray-800 dark:bg-white/[0.03]",
              selectedId === c._id && "ring-2 ring-blue-200 border-blue-300"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="h-6 w-6 grid place-items-center">
                <DepthDot depth={(c as any).depth ?? 0} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium truncate text-slate-900 dark:text-white/90">
                  {c.name}
                </div>
                <div className="text-xs text-slate-500 truncate">{crumb}</div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <div className="text-[10px] px-1.5 py-0.5 rounded border border-slate-200 text-slate-600">
                  {((c as any).childCount ?? 0) === 0
                    ? "Leaf"
                    : `${(c as any).childCount} child${
                        ((c as any).childCount ?? 0) > 1 ? "ren" : ""
                      }`}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(c);
                  }}
                  className="text-[11px] px-1.5 py-0.5 rounded border border-slate-200 hover:bg-slate-50 dark:border-gray-700 dark:hover:bg-white/10"
                  title="Edit category"
                >
                  Edit
                </button>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
