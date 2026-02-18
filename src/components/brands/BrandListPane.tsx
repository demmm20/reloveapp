import { useEffect, useState } from "react";
import { httpGet } from "../../lib/http";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { AdminListResp } from "../../types/brand";
import clsx from "clsx";
import Checkbox from "../form/input/Checkbox";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import CreateBrandDialog from "./CreateBrandDialog";
import ComponentCard from "../common/ComponentCard"; // <-- from brands → common (one level up to ../common)

function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-3 py-2">
      <div className="h-8 w-8 rounded bg-slate-200 animate-pulse" />
      <div className="flex-1 space-y-1">
        <div className="h-3 w-40 rounded bg-slate-200 animate-pulse" />
        <div className="h-2.5 w-24 rounded bg-slate-200 animate-pulse" />
      </div>
    </div>
  );
}

export function BrandListPane({
  selectedId,
  onSelect,
  onError,
  refreshKey,
}: {
  selectedId?: string | null;
  onSelect: (id: string) => void;
  onError: (title: string, desc?: string) => void;
  refreshKey?: number; // 👈 new
}) {
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q, 300);
  const [page, setPage] = useState(1);
  const [isActiveOnly, setIsActiveOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AdminListResp | null>(null);
  const [openCreate, setOpenCreate] = useState(false);

  const fetchList = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (dq.trim()) params.set("q", dq.trim());
      if (isActiveOnly) params.set("isActive", "true");
      params.set("page", String(page));
      params.set("limit", "20");
      const resp = await httpGet<AdminListResp>(
        `/brands/admin?${params.toString()}`
      );
      setData(resp);
    } catch (e: any) {
      onError("Load brands failed", e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, isActiveOnly, page, refreshKey]); // 👈 include

  const total = data?.total ?? 0;

  return (
    <ComponentCard title="Brands" desc={`${total} total`}>
      <div className="flex items-center justify-between gap-2">
        <div className="relative w-full">
          <Input
            placeholder="Search brand name or slug…"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
          />
        </div>

        <label className="text-xs flex items-center gap-2 select-none px-2 py-1 rounded-md border border-slate-200 hover:bg-slate-50 dark:border-gray-700">
          <Checkbox
            checked={isActiveOnly}
            onChange={(checked) => {
              setPage(1);
              setIsActiveOnly(!!checked);
            }}
          />
          Active only
        </label>

        <Button variant="primary" onClick={() => setOpenCreate(true)}>
          Add
        </Button>
        <Button onClick={fetchList}>Refresh</Button>
      </div>

      <div className="h-[58vh] overflow-y-auto pr-1 space-y-1">
        {loading &&
          Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

        {!loading && (data?.items?.length ?? 0) === 0 && (
          <div className="text-sm text-slate-500 p-3">
            No brands found. Try adjusting filters.
          </div>
        )}

        {data?.items?.map((b: any) => (
          <button
            key={b._id}
            onClick={() => onSelect(b._id)}
            className={clsx(
              "w-full text-left rounded-xl border transition group",
              "border-slate-200 bg-white hover:bg-slate-50/60 px-3 py-2 dark:border-gray-800 dark:bg-white/[0.03]",
              selectedId === b._id && "ring-2 ring-blue-200 border-blue-300"
            )}
          >
            <div className="flex items-center gap-3">
              {b.logoUrl ? (
                <img
                  src={b.logoUrl}
                  alt={b.name}
                  className="h-8 w-8 rounded bg-white object-contain border border-slate-200 dark:border-gray-800"
                />
              ) : (
                <div className="h-8 w-8 rounded bg-slate-100 grid place-items-center text-xs font-medium border border-slate-200 dark:border-gray-800">
                  {(b.name ?? "??").slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="font-medium truncate text-slate-900 dark:text-white/90">
                  {b.name}
                </div>
                <div className="text-xs text-slate-500 truncate">{b.slug}</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-gray-800 flex items-center justify-between text-sm">
        <div className="text-slate-600 dark:text-slate-300">
          Page {data?.page ?? 1} / {data?.totalPages ?? 1}
        </div>
        <div className="flex gap-2">
          <Button
            disabled={(data?.page ?? 1) <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Prev
          </Button>
          <Button
            disabled={(data?.page ?? 1) >= (data?.totalPages ?? 1)}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </Button>
        </div>
      </div>

      <CreateBrandDialog
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onError={onError}
        onCreated={(created) => {
          fetchList();
          onSelect(created._id);
        }}
      />
    </ComponentCard>
  );
}
