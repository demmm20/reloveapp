// components/categories/CategoryPane.tsx
import { useEffect, useMemo, useState } from "react";
import ComponentCard from "../common/ComponentCard";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import {
  listCategoriesAdmin,
  updateCategory,
  createCategory,
  deleteCategory,
  type AdminListResp,
  type CategoryDoc,
} from "../../lib/categoriesApi";
import CategoriesAdminAccordion from "./CategoryAdminAccordion";

import CategoryToolbar from "./CategoryToolbar";
import CategoryList from "./CategoryList";
// keep your current paths; change if your files live elsewhere
import CategoryPagination from "../ui/pagination/CategoryPagination";
import CreateCategoryModal from "../ui/modal/CreateCatgoryModal";
import EditCategoryModal from "../ui/modal/EditCategoryModal";
import ConfirmDeleteModal from "../ui/modal/ConfimDeleteModal";

export default function CategoryPane({
  selectedId,
  onSelect,
  onError,
  refreshKey,
}: {
  selectedId?: string | null;
  onSelect: (id: string) => void;
  onError: (title: string, desc?: string) => void;
  refreshKey?: number;
}) {
  // ===== filters, paging, data =====
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q, 300);
  const [page, setPage] = useState(1);
  const [isActiveOnly, setIsActiveOnly] = useState(true);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AdminListResp<CategoryDoc> | null>(null);

  const fetchList = async () => {
    try {
      setLoading(true);
      const resp = await listCategoriesAdmin({
        q: dq.trim() || undefined,
        isActive: isActiveOnly,
        page,
        limit: 20,
      });
      setData(resp);
    } catch (e: any) {
      onError("Load categories failed", e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, isActiveOnly, page, refreshKey]);

  useEffect(() => {
    setPage(1);
  }, [dq, isActiveOnly]);

  const items = useMemo(() => data?.items ?? [], [data]);
  const total = data?.total ?? 0;

  // small helper to resolve a name from list items (fallback if accordion doesn't pass name)
  const getNameById = (id?: string | null) =>
    id ? items.find((i) => i._id === id)?.name ?? null : null;

  // ===== edit modal state =====
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<{
    name: string;
    slug: string;
    isActive: boolean;
    sort: string;
  }>({
    name: "",
    slug: "",
    isActive: true,
    sort: "",
  });

  const openEdit = (cat: CategoryDoc) => {
    setEditId(cat._id);
    setForm({
      name: cat.name ?? "",
      slug: cat.slug ?? "",
      isActive: !!cat.isActive,
      sort: cat.sort != null ? String(cat.sort) : "",
    });
    setEditOpen(true);
  };

  const saveEdit = async () => {
    if (!editId) return;
    try {
      setSaving(true);
      const payload: any = {
        name: form.name.trim(),
        slug: form.slug.trim(), // allow empty -> backend can normalize
        isActive: !!form.isActive,
      };
      if (form.sort !== "" && !Number.isNaN(Number(form.sort))) {
        payload.sort = Number(form.sort);
      }
      await updateCategory(editId, payload);
      setEditOpen(false);
      await fetchList();
    } catch (e: any) {
      onError("Update category failed", e?.message ?? String(e));
    } finally {
      setSaving(false);
    }
  };

  // ===== create modal state =====
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createAsChild, setCreateAsChild] = useState<boolean>(true);
  const [createParentId, setCreateParentId] = useState<string | null>(null);
  const [createParentName, setCreateParentName] = useState<string | null>(null);

  const [cform, setCForm] = useState<{
    name: string;
    slug: string;
    isActive: boolean;
    sort: string;
  }>({
    name: "",
    slug: "",
    isActive: true,
    sort: "",
  });

  // allow optional name from caller; fallback to list lookup
  const openCreate = (prefill?: { id?: string; name?: string }) => {
    if (prefill?.id) {
      setCreateAsChild(true);
      setCreateParentId(prefill.id);
      setCreateParentName(prefill.name ?? getNameById(prefill.id));
    } else {
      setCreateAsChild(!!selectedId);
      setCreateParentId(null);
      setCreateParentName(getNameById(selectedId));
    }
    setCForm({ name: "", slug: "", isActive: true, sort: "" });
    setCreateOpen(true);
  };

  const saveCreate = async () => {
    try {
      setCreating(true);
      const payload: any = {
        name: cform.name.trim(),
        slug: cform.slug.trim(),
      };
      if (cform.sort !== "" && !Number.isNaN(Number(cform.sort))) {
        payload.sort = Number(cform.sort);
      }

      // Determine parent:
      const parentId =
        createParentId ?? (createAsChild && selectedId ? selectedId : null);
      if (parentId) payload.parentId = parentId;

      const created = await createCategory(payload);
      if (cform.isActive === false) {
        await updateCategory(created._id, { isActive: false });
      }

      setCreateOpen(false);
      await fetchList();
      onSelect(created._id);
    } catch (e: any) {
      onError("Create category failed", e?.message ?? String(e));
    } finally {
      setCreating(false);
    }
  };

  // ===== delete confirm state =====
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!editId) return;
    try {
      setDeleting(true);
      await deleteCategory(editId);
      setConfirmDeleteOpen(false);
      setEditOpen(false);
      if (selectedId === editId) {
        onSelect(""); // change to null if your parent expects null
      }
      await fetchList();
    } catch (e: any) {
      onError("Delete category failed", e?.message ?? String(e));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ComponentCard title="Categories" desc={`${total} total`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* ===== LEFT ===== */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
          <CategoryToolbar
            q={q}
            onQChange={setQ}
            isActiveOnly={isActiveOnly}
            onToggleActiveOnly={setIsActiveOnly}
            onAdd={() => openCreate()}
            onRefresh={fetchList}
          />

          <CategoryList
            items={items}
            loading={loading}
            selectedId={selectedId}
            onSelect={onSelect}
            onEdit={(c) => openEdit(c)}
          />

          <CategoryPagination
            page={data?.page ?? 1}
            totalPages={data?.totalPages ?? 1}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => p + 1)}
          />
        </div>

        {/* ===== RIGHT ===== */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 lg:sticky lg:top-4 self-start">
          <div>
            <div className="mb-2 text-sm font-medium text-slate-700">
              Browse hierarchy (expand a row to see its children)
            </div>
            <CategoriesAdminAccordion
              onError={onError}
              onEdit={(node) =>
                openEdit({
                  _id: node._id,
                  name: node.name,
                  slug: node.slug,
                } as any)
              }
              // If your accordion can pass a name, call: onAddChild={(id, name) => openCreate({ id, name })}
              onAddChild={(parentId) => openCreate({ id: parentId })}
              height={320}
              accordionMode
              expandOnRowClick
              showExpandButton={false}
            />
          </div>
        </div>

        {/* ===== MODALS ===== */}
        <CreateCategoryModal
          isOpen={createOpen}
          value={cform}
          onChange={(patch) => setCForm((f) => ({ ...f, ...patch }))}
          createAsChild={createAsChild}
          onToggleCreateAsChild={(v) => setCreateAsChild(!!v)}
          selectedId={selectedId}
          parentName={
            createParentId
              ? createParentName ?? getNameById(createParentId)
              : getNameById(selectedId)
          }
          onSubmit={saveCreate}
          onClose={() => setCreateOpen(false)}
          creating={creating}
        />

        <EditCategoryModal
          isOpen={editOpen}
          value={form}
          onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
          onSubmit={saveEdit}
          onClose={() => setEditOpen(false)}
          onAskDelete={() => setConfirmDeleteOpen(true)}
          saving={saving}
        />

        <ConfirmDeleteModal
          isOpen={confirmDeleteOpen}
          onClose={() => setConfirmDeleteOpen(false)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      </div>
    </ComponentCard>
  );
}
