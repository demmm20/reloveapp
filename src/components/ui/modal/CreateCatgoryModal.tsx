// components/ui/modal/CreateCategoryModal.tsx
import { Modal } from "../../ui/modal";
import Input from "../../form/input/InputField";
import Checkbox from "../../form/input/Checkbox";

export type CreateCategoryForm = {
  name: string;
  slug: string;
  isActive: boolean;
  sort: string; // keep as string in UI
};

export type CreateCategoryModalProps = {
  isOpen: boolean;
  value: CreateCategoryForm;
  onChange: (patch: Partial<CreateCategoryForm>) => void;

  /** If true, will create as a child of the selected/explicit parent */
  createAsChild: boolean;
  onToggleCreateAsChild: (v: boolean) => void;

  /** Currently selected parent id (if any) used to enable/disable the checkbox */
  selectedId?: string | null;

  /** Human-friendly name of the parent to display next to the checkbox */
  parentName?: string | null;

  /** Submit & close handlers */
  onSubmit: () => void;
  onClose: () => void;

  /** While calling API */
  creating?: boolean;
};

export default function CreateCategoryModal({
  isOpen,
  value,
  onChange,
  createAsChild,
  onToggleCreateAsChild,
  selectedId,
  parentName,
  onSubmit,
  onClose,
  creating,
}: CreateCategoryModalProps) {
  const parentDisplay = parentName ?? (selectedId ? "selected" : "root");

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-[560px] p-5 lg:p-8"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <h4 className="mb-4 text-lg font-medium">Create Category</h4>

        <div className="space-y-3">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Name
            </label>
            <Input
              value={value.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="Category name"
              required
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Slug
            </label>
            <Input
              value={value.slug}
              onChange={(e) => onChange({ slug: e.target.value })}
              placeholder="leave empty to auto-generate from name"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Leave blank to auto-generate from name (kebab-case).
            </p>
          </div>

          {/* Sort + Active */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Sort
              </label>
              <Input
                type="number"
                value={value.sort}
                onChange={(e) => onChange({ sort: e.target.value })}
                placeholder="optional"
              />
            </div>

            <label className="text-xs flex items-center gap-2 mt-6 select-none px-2 py-1 rounded-md border border-slate-200 dark:border-gray-700">
              <Checkbox
                checked={value.isActive}
                onChange={(checked) => onChange({ isActive: !!checked })}
              />
              Active
            </label>
          </div>

          {/* Parent toggle with name */}
          <label
            className="text-xs flex items-center gap-2 select-none px-2 py-1 rounded-md border border-slate-200 dark:border-gray-700"
            title={parentName || undefined}
          >
            <Checkbox
              checked={createAsChild}
              onChange={(checked) => onToggleCreateAsChild(!!checked)}
              disabled={!selectedId && !parentName}
            />
            Create under selected (parent ={" "}
            <span className="font-medium">{parentDisplay}</span>)
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn" disabled={!!creating}>
            {creating ? "Creating…" : "Create"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
