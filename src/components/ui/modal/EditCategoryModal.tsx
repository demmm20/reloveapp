// =========================
// components/categories/modals/EditCategoryModal.tsx
// =========================
import { Modal } from "../../ui/modal";
import Input from "../../form/input/InputField";
import Checkbox from "../../form/input/Checkbox";

export type EditCategoryForm = {
  name: string;
  slug: string;
  isActive: boolean;
  sort: string; // string in UI, parent can coerce
};

export type EditCategoryModalProps = {
  isOpen: boolean;
  value: EditCategoryForm;
  onChange: (patch: Partial<EditCategoryForm>) => void;
  onSubmit: () => void; // parent calls API
  onClose: () => void;
  onAskDelete: () => void;
  saving?: boolean;
};

export default function EditCategoryModal({
  isOpen,
  value,
  onChange,
  onSubmit,
  onClose,
  onAskDelete,
  saving,
}: EditCategoryModalProps) {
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
        <h4 className="mb-4 text-lg font-medium">Edit Category</h4>

        <div className="space-y-3">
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
        </div>

        <div className="flex items-center justify-between mt-6">
          <button
            type="button"
            className="btn !border-red-600 !text-red-600"
            onClick={onAskDelete}
          >
            Delete
          </button>
          <div className="flex items-center gap-3">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button className="btn" disabled={!!saving}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

// =========================
// HOW TO USE inside CategoryPane.tsx (excerpt)
// =========================
// import CategoryToolbar from "./CategoryToolbar";
// import CategoryList from "./CategoryList";
// import CategoryPagination from "./CategoryPagination";
// import CreateCategoryModal from "./modals/CreateCategoryModal";
// import EditCategoryModal from "./modals/EditCategoryModal";
// import ConfirmDeleteModal from "./modals/ConfirmDeleteModal";

// ...inside return
// <CategoryToolbar
//   q={q}
//   onQChange={setQ}
//   isActiveOnly={isActiveOnly}
//   onToggleActiveOnly={setIsActiveOnly}
//   onAdd={() => openCreate()}
//   onRefresh={fetchList}
// />
//
// <CategoryList
//   items={items}
//   loading={loading}
//   selectedId={selectedId}
//   onSelect={onSelect}
//   onEdit={(c) => openEdit(c)}
// />
//
// <CategoryPagination
//   page={data?.page ?? 1}
//   totalPages={data?.totalPages ?? 1}
//   onPrev={() => setPage((p) => Math.max(1, p - 1))}
//   onNext={() => setPage((p) => p + 1)}
// />
//
// <CreateCategoryModal
//   isOpen={createOpen}
//   value={cform}
//   onChange={(patch) => setCForm((f) => ({ ...f, ...patch }))}
//   createAsChild={createAsChild}
//   onToggleCreateAsChild={(v) => setCreateAsChild(!!v)}
//   selectedId={selectedId}
//   onSubmit={() => saveCreate()}
//   onClose={() => setCreateOpen(false)}
//   creating={creating}
// />
//
// <EditCategoryModal
//   isOpen={editOpen}
//   value={form}
//   onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
//   onSubmit={() => saveEdit()}
//   onClose={() => setEditOpen(false)}
//   onAskDelete={() => setConfirmDeleteOpen(true)}
//   saving={saving}
// />
//
// <ConfirmDeleteModal
//   isOpen={confirmDeleteOpen}
//   onClose={() => setConfirmDeleteOpen(false)}
//   onConfirm={handleDelete}
//   deleting={deleting}
// />
