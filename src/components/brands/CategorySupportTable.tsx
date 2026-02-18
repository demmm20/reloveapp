// CategorySupportTable.tsx
import clsx from "clsx";
import Button from "../ui/button/Button";

export default function CategorySupportTable({
  rows,
  selected,
  setSelected,
  onRemoveAll,
  onSelectAll,
  onClear,
  removing,
  loading, // 👈 NEW
}: {
  rows: any[];
  selected: Record<string, boolean>;
  setSelected: (
    updater: (prev: Record<string, boolean>) => Record<string, boolean>
  ) => void;
  onRemoveAll: () => void;
  onSelectAll: () => void;
  onClear: () => void;
  removing: boolean;
  loading?: boolean; // 👈 NEW
}) {
  const selectedCount = Object.values(selected).filter(Boolean).length;

  return (
    <>
      <div className="flex-1 min-h-0 border rounded-xl overflow-hidden border-slate-200">
        <div className="h-[360px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white border-b border-slate-200">
              <tr className="text-slate-600">
                <th className="w-[44px] text-left p-2">Sel</th>
                <th className="text-left p-2">Breadcrumb</th>
                <th className="w-[90px] text-left p-2">Leaf?</th>
                <th className="w-[80px] text-left p-2">Depth</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="p-3 text-slate-500">
                    Loading supported categories…
                  </td>
                </tr>
              )}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-3 text-slate-500">
                    No supported categories yet.
                  </td>
                </tr>
              )}
              {!loading &&
                rows.map((c: any, i: number) => {
                  const breadcrumb = c?.ancestors?.length
                    ? [...c.ancestors.map((a: any) => a.name), c.name].join(
                        " → "
                      )
                    : c?.name ?? c?.slug ?? "(unknown)";
                  const isLeaf = (c?.childCount ?? 0) === 0;
                  return (
                    <tr
                      key={c._id}
                      className={clsx(
                        "border-b last:border-b-0 border-slate-200",
                        i % 2 === 1 && "bg-slate-50/40"
                      )}
                    >
                      <td className="p-2">
                        <input
                          type="checkbox"
                          checked={!!selected[c._id]}
                          onChange={(e) =>
                            setSelected((s) => ({
                              ...s,
                              [c._id]: e.target.checked,
                            }))
                          }
                        />
                      </td>
                      <td className="p-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-xs">
                            {c?.slug}
                          </span>
                          <span className="truncate">{breadcrumb}</span>
                        </div>
                      </td>
                      <td className="p-2">{isLeaf ? "Yes" : "No"}</td>
                      <td className="p-2">{c?.depth ?? "-"}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="text-sm text-slate-600">Selected: {selectedCount}</div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={onSelectAll}
            disabled={rows.length === 0 || loading}
          >
            Select all
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onClear}
            disabled={selectedCount === 0 || loading}
          >
            Clear
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={onRemoveAll}
            disabled={removing || selectedCount === 0 || loading}
            className="!ring-red-600 !bg-red-600 hover:!bg-red-800 dark:hover:!bg-red-900/20"
          >
            {removing ? "Removing…" : "Delete"}
          </Button>
        </div>
      </div>
    </>
  );
}
