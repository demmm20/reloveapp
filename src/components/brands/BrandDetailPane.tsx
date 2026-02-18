import ComponentCard from "../common/ComponentCard";
import BrandHeader from "./BrandHeader";
import CategorySearchBox from "./CategorySearchBox";
import BrandCategoryAccordion from "./BrandCategoryAccordion";
import CategorySupportTable from "./CategorySupportTable";
import PendingChips from "./PendingChips";

import { useBrand } from "../../hooks/useBrand";
import { useBrandCategoryEdits } from "../../hooks/useBrandCategoryEdits";
import {
  updateBrand,
  deleteBrand as apiDeleteBrand,
} from "../../lib/brandsApi";
import { Modal } from "../ui/modal";
import { useModal } from "../../hooks/useModal";
import { useCallback, useEffect, useState } from "react";

export default function BrandDetailPane({
  brandId,
  onError,
  onInfo,
  onDeleted,
  onUpdated,
}: {
  brandId: string | null;
  onError: (title: string, desc?: string) => void;
  onInfo: (title: string, desc?: string) => void;
  onDeleted?: () => void;
  onUpdated?: () => void;
}) {
  const { brand, setBrand, supportedCats, setCatCache, loading } = useBrand(
    brandId,
    onError
  );
  const {
    pendingAdd,
    removeFromPending,
    addPendingNow,
    selectedRemove,
    setSelectedRemove,
    selectAllVisible,
    clearSelection,
    removeSelectedNow,
    pickCategory,
    removing,
  } = useBrandCategoryEdits(
    brand,
    setBrand,
    setCatCache,
    onInfo,
    onError,
    onUpdated
  );

  // edit modal (kept minimal here)
  const editModal = useModal();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    website: "",
    logoUrl: "",
    isActive: true,
  });

  useEffect(() => {
    if (!brand) return;
    setForm({
      name: brand.name,
      slug: brand.slug,
      website: brand.website ?? "",
      logoUrl: brand.logoUrl ?? "",
      isActive: !!brand.isActive,
    });
  }, [brand]);

  const onToggleActive = useCallback(
    async (val: boolean) => {
      if (!brand) return;
      try {
        const updated = await updateBrand(brand._id, { isActive: val });
        setBrand(updated);
        onInfo("Brand updated", `isActive → ${val}`);
        onUpdated?.();
      } catch (e: any) {
        onError("Failed to update", e?.message ?? String(e));
      }
    },
    [brand, setBrand, onInfo, onUpdated, onError]
  );

  const saveBrand = useCallback(async () => {
    if (!brand) return;
    try {
      setSaving(true);
      const updated = await updateBrand(brand._id, {
        name: form.name,
        slug: form.slug,
        website: form.website || null,
        logoUrl: form.logoUrl || null,
        isActive: !!form.isActive,
      });
      setBrand(updated);
      onInfo("Brand updated", updated.name);
      editModal.closeModal();
      onUpdated?.();
    } catch (e: any) {
      onError("Update failed", e?.message ?? String(e));
    } finally {
      setSaving(false);
    }
  }, [brand, form, setBrand, onInfo, onUpdated, onError, editModal]);

  // delete modal
  const deleteModal = useModal();
  const [deleting, setDeleting] = useState(false);
  const deleteBrand = useCallback(async () => {
    if (!brand) return;
    try {
      setDeleting(true);
      await apiDeleteBrand(brand._id);
      deleteModal.closeModal();
      onInfo("Brand deleted", brand.name);
      onDeleted?.();
      onUpdated?.();
    } catch (e: any) {
      onError("Delete failed", e?.message ?? String(e));
    } finally {
      setDeleting(false);
    }
  }, [brand, deleteModal, onDeleted, onUpdated, onInfo, onError]);

  if (!brandId) {
    return (
      <ComponentCard title="Brand details">
        <div className="text-sm text-slate-600">
          Pick a brand on the left to manage supported categories.
        </div>
      </ComponentCard>
    );
  }

  return (
    <div className="relative">
      <ComponentCard
        title={brand?.name ?? "—"}
        desc={brand?.slug ? `/${brand.slug}` : ""}
        className="h-full"
      >
        <BrandHeader
          brand={brand}
          onToggleActive={onToggleActive}
          onEdit={editModal.openModal}
          onDelete={deleteModal.openModal}
        />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 overflow-hidden mt-4">
          {/* Add */}
          <div className="flex flex-col overflow-hidden">
            <div className="font-medium mb-2 text-slate-900 dark:text-white/90">
              Add supported categories
            </div>
            <CategorySearchBox onPick={pickCategory} onError={onError} />
            <div className="mt-3">
              <BrandCategoryAccordion
                onPick={pickCategory}
                onError={onError}
                height={360}
                accordionMode
              />
            </div>
            <PendingChips
              pending={pendingAdd}
              onRemove={removeFromPending}
              onAdd={addPendingNow}
            />
          </div>

          {/* Current */}
          <div className="flex flex-col min-h-0">
            <div className="font-medium mb-2 text-slate-900 dark:text-white/90">
              Currently supported
            </div>
            <CategorySupportTable
              rows={supportedCats}
              selected={selectedRemove}
              setSelected={setSelectedRemove}
              onRemoveAll={removeSelectedNow}
              onSelectAll={selectAllVisible}
              onClear={clearSelection}
              removing={removing}
              loading={loading}
            />
          </div>
        </div>
      </ComponentCard>

      {/* EDIT MODAL (abbrev.) */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.closeModal}
        className="max-w-[584px] p-5 lg:p-10"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveBrand();
          }}
        >
          <h4 className="mb-6 text-lg font-medium">Edit Brand</h4>
          {/* inputs... */}
          <div className="flex items-center justify-end w-full gap-3 mt-6">
            <button
              type="button"
              className="btn"
              onClick={editModal.closeModal}
            >
              Close
            </button>
            <button className="btn" disabled={saving}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE MODAL (abbrev.) */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.closeModal}
        showCloseButton={false}
        className="max-w-[507px] p-6 lg:p-10"
      >
        <div className="text-center">
          <h4 className="mb-2 text-2xl font-semibold">
            Delete “{brand?.name}”?
          </h4>
          <p className="text-sm text-gray-500">This action cannot be undone.</p>
          <div className="flex items-center justify-center w-full gap-3 mt-8">
            <button className="btn" onClick={deleteModal.closeModal}>
              Cancel
            </button>
            <button
              className="btn !bg-red-600 !text-white"
              onClick={deleteBrand}
              disabled={deleting}
            >
              {deleting ? "Deleting…" : "Delete Brand"}
            </button>
          </div>
        </div>
      </Modal>

      {loading && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] grid place-items-center">
          <div className="px-4 py-2 rounded-lg border border-slate-200 bg-white shadow-sm">
            Loading brand…
          </div>
        </div>
      )}
    </div>
  );
}
