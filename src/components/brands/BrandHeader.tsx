import Button from "../ui/button/Button";
export default function BrandHeader({
  brand,
  onToggleActive,
  onEdit,
  onDelete,
}: any) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        {brand?.logoUrl ? (
          <img
            src={brand.logoUrl}
            alt={brand.name}
            className="h-10 w-10 rounded bg-white object-contain border border-slate-200"
          />
        ) : (
          <div className="h-10 w-10 rounded bg-slate-100 grid place-items-center text-sm font-semibold border border-slate-200">
            {(brand?.name ?? "—").slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="flex items-center gap-4 text-sm">
          {brand?.website && (
            <a
              href={brand.website}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 hover:underline"
            >
              Website ↗
            </a>
          )}
          {brand?.logoUrl && (
            <a
              href={brand.logoUrl}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 hover:underline"
            >
              Logo ↗
            </a>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <label className="text-xs flex items-center gap-2 select-none">
          <span className="px-2 py-0.5 text-xs rounded bg-slate-100">
            Active
          </span>
          <input
            type="checkbox"
            checked={!!brand?.isActive}
            onChange={(e) => onToggleActive(e.target.checked)}
          />
        </label>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={onEdit}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={onDelete}
            className="!bg-red-600 hover:!bg-red-700 disabled:!bg-red-300"
          >
            Delete
          </Button>{" "}
        </div>
      </div>
    </div>
  );
}
