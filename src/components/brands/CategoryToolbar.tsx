// =========================
// components/categories/CategoryToolbar.tsx
// =========================
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";

export type CategoryToolbarProps = {
  q: string;
  onQChange: (v: string) => void;
  isActiveOnly: boolean;
  onToggleActiveOnly: (v: boolean) => void;
  onAdd: () => void;
  onRefresh: () => void;
};

export default function CategoryToolbar({
  q,
  onQChange,
  isActiveOnly,
  onToggleActiveOnly,
  onAdd,
  onRefresh,
}: CategoryToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex-1 min-w-[260px]">
        <Input
          placeholder="Search category name or slug…"
          value={q}
          onChange={(e) => onQChange(e.target.value)}
        />
      </div>

      <label className="text-xs flex items-center gap-2 select-none px-2 py-1 rounded-md border border-slate-200 hover:bg-slate-50 dark:border-gray-700">
        <Checkbox
          checked={isActiveOnly}
          onChange={(checked) => onToggleActiveOnly(!!checked)}
        />
        Active only
      </label>

      <Button onClick={onAdd}>Add</Button>
      <Button onClick={onRefresh}>Refresh</Button>
    </div>
  );
}
