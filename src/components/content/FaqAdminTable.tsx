"use client";

import { useState, useRef, useCallback } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useToast } from "@/context/ToastContex";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { GripVertical } from "lucide-react";
import {
  useFaqs,
  useCreateFaq,
  useUpdateFaq,
  useDeleteFaq,
  useReorderFaqs,
  type FaqItem,
} from "@/hooks/useFaqs";
import { UpdateFaqPayload } from "@/service/faqService";

const ROW_TYPE = "FAQ_ROW";

// ---------------------------------------------------------------------------
// Draggable row
// ---------------------------------------------------------------------------
type DragItem = { index: number };

function FaqRow({
  faq,
  index,
  onEdit,
  onDelete,
  moveRow,
  onDragEnd,
}: {
  faq: FaqItem;
  index: number;
  onEdit: (faq: FaqItem) => void;
  onDelete: (faq: FaqItem) => void;
  moveRow: (from: number, to: number) => void;
  onDragEnd: () => void;
}) {
  const rowRef = useRef<HTMLTableRowElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);

  const [, drop] = useDrop<DragItem>({
    accept: ROW_TYPE,
    hover(item) {
      if (item.index === index) return;
      moveRow(item.index, index);
      item.index = index;
    },
  });

  const [{ isDragging }, drag, preview] = useDrag({
    type: ROW_TYPE,
    item: { index },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    end: onDragEnd,
  });

  // Row = drop target + drag preview; handle span = drag source
  preview(drop(rowRef));
  drag(handleRef);

  return (
    <tr
      ref={rowRef}
      className={`border-b border-gray-100 dark:border-gray-800 transition-opacity ${isDragging ? "opacity-40" : "opacity-100"}`}
    >
      <TableCell className="px-4 py-3 w-10">
        <span
          ref={handleRef}
          className="cursor-grab text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 inline-flex"
        >
          <GripVertical size={18} />
        </span>
      </TableCell>
      <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 w-16">
        {faq.orderIndex}
      </TableCell>
      <TableCell className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white/90 max-w-[220px] truncate">
        {faq.category}
      </TableCell>
      <TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 max-w-xs truncate">
        {faq.question}
      </TableCell>
      <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate">
        {faq.answer}
      </TableCell>
      <TableCell className="px-4 py-3 w-24">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(faq)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
            aria-label="Edit"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(faq)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            aria-label="Delete"
          >
            <TrashBinIcon className="w-4 h-4" />
          </button>
        </div>
      </TableCell>
    </tr>
  );
}

// ---------------------------------------------------------------------------
// Inline form (add / edit)
// ---------------------------------------------------------------------------
type FormState = { category: string; question: string; answer: string; orderIndex: string };

const EMPTY_FORM: FormState = { category: "", question: "", answer: "", orderIndex: "" };

function FaqForm({
  initial,
  onSubmit,
  onCancel,
  loading,
  submitLabel,
}: {
  initial: FormState;
  onSubmit: (v: FormState) => void;
  onCancel: () => void;
  loading: boolean;
  submitLabel: string;
}) {
  const [form, setForm] = useState<FormState>(initial);
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const inputCls =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90";

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
      <h4 className="mb-4 text-sm font-semibold text-gray-800 dark:text-white/90">
        {submitLabel === "Add" ? "New FAQ" : "Edit FAQ"}
      </h4>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
            Category <span className="text-red-500">*</span>
          </label>
          <input className={inputCls} value={form.category} onChange={set("category")} placeholder="e.g. Account" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
            Order Index
          </label>
          <input className={inputCls} type="number" value={form.orderIndex} onChange={set("orderIndex")} placeholder="auto" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
            Question <span className="text-red-500">*</span>
          </label>
          <input className={inputCls} value={form.question} onChange={set("question")} placeholder="Enter the question" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
            Answer <span className="text-red-500">*</span>
          </label>
          <textarea
            className={`${inputCls} min-h-[100px] resize-y`}
            value={form.answer}
            onChange={set("answer")}
            placeholder="Enter the answer"
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
        >
          Cancel
        </button>
        <button
          disabled={loading || !form.category || !form.question || !form.answer}
          onClick={() => onSubmit(form)}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {loading ? "Saving…" : submitLabel}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Delete confirmation modal
// ---------------------------------------------------------------------------
function DeleteModal({
  faq,
  onConfirm,
  onCancel,
  loading,
}: {
  faq: FaqItem;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
        <h4 className="mb-2 text-base font-semibold text-gray-800 dark:text-white/90">Delete FAQ?</h4>
        <p className="mb-1 text-sm text-gray-600 dark:text-gray-400">
          This will permanently delete:
        </p>
        <p className="mb-5 rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-800 dark:bg-gray-800 dark:text-white/80">
          &ldquo;{faq.question}&rdquo;
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            disabled={loading}
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function FaqAdminTable() {
  const { showToast } = useToast();

  const { data: faqs = [], isLoading, isError } = useFaqs();

  // Local ordered copy for optimistic drag-reorder
  const [localFaqs, setLocalFaqs] = useState<FaqItem[] | null>(null);
  const displayFaqs = localFaqs ?? faqs;

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [deletingFaq, setDeletingFaq] = useState<FaqItem | null>(null);

  // Mutations
  const createMut = useCreateFaq();
  const updateMut = useUpdateFaq();
  const deleteMut = useDeleteFaq();
  const reorderMut = useReorderFaqs();

  // Drag handlers
  const moveRow = useCallback(
    (from: number, to: number) => {
      setLocalFaqs((prev) => {
        const arr = [...(prev ?? faqs)];
        const [moved] = arr.splice(from, 1);
        arr.splice(to, 0, moved);
        return arr;
      });
    },
    [faqs],
  );

  const handleDragEnd = useCallback(() => {
    if (!localFaqs) return;
    reorderMut.mutate(localFaqs.map((f) => f._id), {
      onError: () => {
        setLocalFaqs(null);
        showToast({ variant: "error", title: "Failed to save order" });
      },
      onSuccess: () => setLocalFaqs(null),
    });
  }, [localFaqs, reorderMut, showToast]);

  // Form submit handlers
  function handleCreate(form: FormState) {
    createMut.mutate(
      {
        category: form.category,
        question: form.question,
        answer: form.answer,
        orderIndex: form.orderIndex !== "" ? Number(form.orderIndex) : faqs.length,
      },
      {
        onSuccess: () => {
          setShowAddForm(false);
          showToast({ variant: "success", title: "FAQ created" });
        },
        onError: () => showToast({ variant: "error", title: "Failed to create FAQ" }),
      },
    );
  }

  function handleUpdate(form: FormState) {
    if (!editingFaq) return;
    const payload: UpdateFaqPayload = {
      category: form.category,
      question: form.question,
      answer: form.answer,
      orderIndex: form.orderIndex !== "" ? Number(form.orderIndex) : editingFaq.orderIndex,
    };
    updateMut.mutate(
      { id: editingFaq._id, payload },
      {
        onSuccess: () => {
          setEditingFaq(null);
          showToast({ variant: "success", title: "FAQ updated" });
        },
        onError: () => showToast({ variant: "error", title: "Failed to update FAQ" }),
      },
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-5">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">FAQ Management</h2>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {faqs.length} item{faqs.length !== 1 ? "s" : ""} · drag to reorder
            </p>
          </div>
          {!showAddForm && !editingFaq && (
            <button
              onClick={() => setShowAddForm(true)}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              + Add FAQ
            </button>
          )}
        </div>

        {/* Add form */}
        {showAddForm && (
          <FaqForm
            initial={EMPTY_FORM}
            onSubmit={handleCreate}
            onCancel={() => setShowAddForm(false)}
            loading={createMut.isPending}
            submitLabel="Add"
          />
        )}

        {/* Edit form */}
        {editingFaq && (
          <FaqForm
            initial={{
              category: editingFaq.category,
              question: editingFaq.question,
              answer: editingFaq.answer,
              orderIndex: String(editingFaq.orderIndex),
            }}
            onSubmit={handleUpdate}
            onCancel={() => setEditingFaq(null)}
            loading={updateMut.isPending}
            submitLabel="Save"
          />
        )}

        {/* Table */}
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-100 dark:border-gray-800">
                  <TableCell isHeader className="px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 w-10">{null}</TableCell>
                  <TableCell isHeader className="px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 w-16">
                    Order
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Category
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Question
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Answer
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 w-24">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                      Loading…
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-red-500 dark:text-red-400">
                      Failed to load FAQs. Please try again.
                    </td>
                  </tr>
                ) : displayFaqs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                      No FAQs yet. Click &ldquo;+ Add FAQ&rdquo; to create one.
                    </td>
                  </tr>
                ) : (
                  displayFaqs.map((faq, index) => (
                    <FaqRow
                      key={faq._id}
                      faq={faq}
                      index={index}
                      onEdit={setEditingFaq}
                      onDelete={setDeletingFaq}
                      moveRow={moveRow}
                      onDragEnd={handleDragEnd}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      {deletingFaq && (
        <DeleteModal
          faq={deletingFaq}
          onConfirm={() =>
            deleteMut.mutate(deletingFaq._id, {
              onSuccess: () => {
                setDeletingFaq(null);
                showToast({ variant: "success", title: "FAQ deleted" });
              },
              onError: () => showToast({ variant: "error", title: "Failed to delete FAQ" }),
            })
          }
          onCancel={() => setDeletingFaq(null)}
          loading={deleteMut.isPending}
        />
      )}
    </DndProvider>
  );
}
