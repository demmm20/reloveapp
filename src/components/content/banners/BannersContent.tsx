"use client";

/**
 * BannersContent
 *
 * Page-level orchestrator for /content/banners.
 * Responsibilities:
 *  - Fetch all banners via React Query
 *  - Own tab selection, panel open/close state, and delete confirm state
 *  - Fire create / update / delete / reorder mutations
 *  - Delegate rendering to BannersTable (rows + drag) and BannerFormPanel (right panel)
 *
 * This file intentionally contains NO form logic and NO upload logic.
 * Those live in BannerFormPanel.tsx.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import Image from "next/image";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";

import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Switch from "@/components/form/switch/Switch";
import BannerFormPanel from "./BannerFormPanel";
import { Banner, BannerType, CreateBannerPayload } from "@/service/bannerService";
import {
  useBanners,
  useCreateBanner,
  useUpdateBanner,
  useReorderBanner,
  useDeleteBanner,
} from "@/hooks/useBanners";

// ─── Constants ────────────────────────────────────────────────────────────────

const DND_TYPE = "BANNER_ROW";

const TABS: { key: BannerType; label: string }[] = [
  { key: "hero", label: "Hero Banners" },
  { key: "promo_static", label: "Promo Static Banners" },
];

// ─── Draggable row ────────────────────────────────────────────────────────────

interface DragItem {
  id: string;
  index: number;
}

interface BannerRowProps {
  banner: Banner;
  index: number;
  moveRow: (from: number, to: number) => void;
  onDropEnd: () => void;
  onToggleActive: (id: string, isActive: boolean) => void;
  onEdit: (banner: Banner) => void;
  onDeleteClick: (banner: Banner) => void;
}

function BannerRow({
  banner,
  index,
  moveRow,
  onDropEnd,
  onToggleActive,
  onEdit,
  onDeleteClick,
}: BannerRowProps) {
  const rowRef = useRef<HTMLTableRowElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);

  const [, drop] = useDrop<DragItem>({
    accept: DND_TYPE,
    hover(item) {
      if (item.index === index) return;
      moveRow(item.index, index);
      item.index = index;
    },
  });

  const [{ isDragging }, drag, dragPreview] = useDrag({
    type: DND_TYPE,
    item: (): DragItem => ({ id: banner._id, index }),
    end: (_item, monitor) => {
      if (monitor.didDrop()) onDropEnd();
    },
    collect: (m) => ({ isDragging: m.isDragging() }),
  });

  // Row = drop target + drag preview; handle span = drag handle
  dragPreview(drop(rowRef));
  drag(handleRef);

  return (
    <tr
      ref={rowRef}
      className={`border-b border-gray-100 transition-opacity dark:border-gray-800 ${
        isDragging ? "opacity-40" : "opacity-100"
      }`}
    >
      <td className="w-10 py-3 pl-5">
        <span
          ref={handleRef}
          className="flex cursor-grab touch-none items-center text-gray-400 hover:text-gray-600 dark:text-gray-600 dark:hover:text-gray-400"
        >
          <GripVertical size={16} />
        </span>
      </td>

      <td className="px-4 py-3">
        <div className="h-12 w-20 overflow-hidden rounded-md bg-gray-100 dark:bg-gray-800">
          {banner.imageUrl ? (
            <Image
              src={banner.imageUrl}
              alt={banner.title ?? "banner"}
              width={80}
              height={48}
              className="h-12 w-20 object-cover"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
              No image
            </div>
          )}
        </div>
      </td>

      <td className="px-4 py-3">
        {banner.title ? (
          <span className="text-sm text-gray-700 dark:text-gray-300">{banner.title}</span>
        ) : (
          <span className="text-sm italic text-gray-400">—</span>
        )}
      </td>

      <td className="px-4 py-3 text-center">
        <span className="text-sm text-gray-500 dark:text-gray-400">{index}</span>
      </td>

      <td className="px-4 py-3">
        <Switch
          key={`${banner._id}-${String(banner.isActive)}`}
          defaultChecked={banner.isActive}
          onChange={(checked) => onToggleActive(banner._id, checked)}
        />
      </td>

      <td className="px-4 py-3">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {new Date(banner.createdAt).toLocaleDateString("en-US", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onEdit(banner)}
            aria-label="Edit banner"
            className="text-gray-500 transition-colors hover:text-gray-800 dark:text-gray-400 dark:hover:text-white/90"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => onDeleteClick(banner)}
            aria-label="Delete banner"
            className="text-gray-500 transition-colors hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ─── BannersTable ─────────────────────────────────────────────────────────────

interface BannersTableProps {
  bannerType: BannerType;
  allBanners: Banner[];
  onToggleActive: (id: string, isActive: boolean) => void;
  onEdit: (banner: Banner) => void;
  onDeleteClick: (banner: Banner) => void;
  onDropEnd: (reordered: Banner[]) => void;
}

function BannersTable({
  bannerType,
  allBanners,
  onToggleActive,
  onEdit,
  onDeleteClick,
  onDropEnd,
}: BannersTableProps) {
  // Local optimistic row order (updates on drag, reverts on server error via parent refetch)
  const [rows, setRows] = useState<Banner[]>([]);

  useEffect(() => {
    setRows(
      allBanners
        .filter((b) => b.type === bannerType)
        .sort((a, b) => a.order - b.order),
    );
  }, [allBanners, bannerType]);

  const rowsRef = useRef<Banner[]>(rows);
  rowsRef.current = rows;

  const moveRow = useCallback((from: number, to: number) => {
    setRows((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }, []);

  const handleDropEnd = useCallback(() => {
    onDropEnd(rowsRef.current);
  }, [onDropEnd]);

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No banners yet. Click &ldquo;Add New Banner&rdquo; to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="custom-scrollbar overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-gray-100 dark:border-gray-800">
            <th className="w-10 py-3 pl-5" />
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Image</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Title</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">Order</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Active</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Created</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((banner, i) => (
            <BannerRow
              key={banner._id}
              banner={banner}
              index={i}
              moveRow={moveRow}
              onDropEnd={handleDropEnd}
              onToggleActive={onToggleActive}
              onEdit={onEdit}
              onDeleteClick={onDeleteClick}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── DeleteConfirmModal ───────────────────────────────────────────────────────

interface DeleteConfirmProps {
  isOpen: boolean;
  bannerTitle?: string;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

function DeleteConfirmModal({ isOpen, bannerTitle, onClose, onConfirm, isPending }: DeleteConfirmProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="relative m-5 w-full max-w-[430px] rounded-3xl bg-white p-6 sm:m-0 dark:bg-gray-900"
    >
      <div className="mb-5 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/15">
          <Trash2 className="h-6 w-6 text-red-500" />
        </div>
        <h4 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white/90">Delete Banner</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Are you sure you want to delete
          {bannerTitle ? ` "${bannerTitle}"` : " this banner"}? This action cannot be undone.
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" className="w-full" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <button
          onClick={onConfirm}
          disabled={isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-5 py-3.5 text-sm font-medium text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Deleting…" : "Delete"}
        </button>
      </div>
    </Modal>
  );
}

// ─── BannersContent ───────────────────────────────────────────────────────────

export default function BannersContent() {
  const [activeTab, setActiveTab] = useState<BannerType>("hero");
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [panelBannerType, setPanelBannerType] = useState<BannerType>("hero");
  const [deletingBanner, setDeletingBanner] = useState<Banner | null>(null);
  const deleteModal = useModal();

  // ── Queries ───────────────────────────────────────────────────────────────

  const { data: allBanners = [], isLoading, isError } = useBanners();

  // ── Mutations ─────────────────────────────────────────────────────────────

  const createMutation = useCreateBanner();
  const updateMutation = useUpdateBanner();
  // TODO RA-78: handleDropEnd fires one PATCH per reordered row (N+1). Add a
  // bulk-reorder endpoint to the backend and replace these individual mutations.
  const orderMutation = useReorderBanner();
  const deleteMutation = useDeleteBanner();

  // ── Event handlers ────────────────────────────────────────────────────────

  function openAddPanel() {
    setEditingBanner(null);
    setPanelBannerType(activeTab);
    setIsPanelOpen(true);
  }

  function openEditPanel(banner: Banner) {
    setEditingBanner(banner);
    setPanelBannerType(banner.type);
    setIsPanelOpen(true);
  }

  function openDeleteConfirm(banner: Banner) {
    setDeletingBanner(banner);
    deleteModal.openModal();
  }

  function handleToggleActive(id: string, isActive: boolean) {
    updateMutation.mutate({ id, payload: { isActive } });
  }

  function handleFormSubmit(payload: CreateBannerPayload) {
    if (editingBanner) {
      // type is immutable after creation — strip it from the PATCH payload
      const { type: _type, ...rest } = payload;
      updateMutation.mutate(
        { id: editingBanner._id, payload: rest },
        { onSuccess: () => setIsPanelOpen(false) },
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => setIsPanelOpen(false) });
    }
  }

  function handleDropEnd(reordered: Banner[]) {
    // Only PATCH rows whose order actually changed
    const serverSlice = allBanners
      .filter((b) => b.type === activeTab)
      .sort((a, b) => a.order - b.order);

    reordered.forEach((banner, i) => {
      const server = serverSlice.find((s) => s._id === banner._id);
      if (server && server.order !== i) {
        orderMutation.mutate({ id: banner._id, order: i });
      }
    });
  }

  // ── Render ────────────────────────────────────────────────────────────────

  const isSavePending = createMutation.isPending || updateMutation.isPending;

  return (
    <DndProvider backend={HTML5Backend}>
      {/* Table card */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">

        {/* Card header */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center dark:border-gray-800">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Banners</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Manage hero and promotional banners displayed to users.
            </p>
          </div>
          <Button onClick={openAddPanel} startIcon={<Plus size={16} />}>
            Add New Banner
          </Button>
        </div>

        {/* Tab strip */}
        <div className="border-b border-gray-200 px-5 pt-4 dark:border-gray-800">
          <nav className="flex overflow-x-auto rounded-lg bg-gray-100 p-1 dark:bg-gray-900 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-200 [&::-webkit-scrollbar-track]:bg-white dark:[&::-webkit-scrollbar-thumb]:bg-gray-600 dark:[&::-webkit-scrollbar-track]:bg-transparent">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center rounded-md px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
                  activeTab === tab.key
                    ? "bg-white text-gray-900 shadow-theme-xs dark:bg-white/[0.03] dark:text-white"
                    : "bg-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Table body */}
        <div className="pb-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <p className="text-sm text-gray-400">Loading banners…</p>
            </div>
          ) : isError ? (
            <div className="flex items-center justify-center py-16">
              <p className="text-sm text-red-500 dark:text-red-400">
                Failed to load banners. Please try again.
              </p>
            </div>
          ) : (
            TABS.map(
              (tab) =>
                activeTab === tab.key && (
                  <BannersTable
                    key={tab.key}
                    bannerType={tab.key}
                    allBanners={allBanners}
                    onToggleActive={handleToggleActive}
                    onEdit={openEditPanel}
                    onDeleteClick={openDeleteConfirm}
                    onDropEnd={handleDropEnd}
                  />
                ),
            )
          )}
        </div>
      </div>

      {/* Right-panel form (create / edit) */}
      <BannerFormPanel
        isOpen={isPanelOpen}
        defaultType={panelBannerType}
        editingBanner={editingBanner}
        onSubmit={handleFormSubmit}
        isPending={isSavePending}
        onClose={() => setIsPanelOpen(false)}
      />

      {/* Delete confirmation */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        bannerTitle={deletingBanner?.title}
        onClose={() => {
          deleteModal.closeModal();
          setDeletingBanner(null);
        }}
        onConfirm={() => {
          if (deletingBanner) {
            deleteMutation.mutate(deletingBanner._id, {
              onSuccess: () => {
                deleteModal.closeModal();
                setDeletingBanner(null);
              },
            });
          }
        }}
        isPending={deleteMutation.isPending}
      />
    </DndProvider>
  );
}
