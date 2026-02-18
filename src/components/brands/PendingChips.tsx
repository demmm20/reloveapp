import Button from "../ui/button/Button";

export default function PendingChips({ pending, onRemove, onAdd }: any) {
  const count = Object.keys(pending).length;
  if (!count) return null;
  return (
    <div className="mt-3">
      <div className="text-xs text-slate-500 mb-2">Pending to add</div>
      <div className="flex flex-wrap gap-2">
        {Object.values<any>(pending).map((r) => (
          <span
            key={r._id}
            className="px-2 py-1 text-xs rounded-full bg-white border border-slate-200 inline-flex items-center gap-2 shadow-sm"
          >
            <span className="truncate max-w-[420px]">{r.breadcrumb}</span>
            <button
              className="opacity-70 hover:opacity-100"
              onClick={() => onRemove(r._id)}
            >
              ✕
            </button>
          </span>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <Button variant="primary" onClick={onAdd}>
          Add {count}
        </Button>
      </div>
    </div>
  );
}
