"use client";

import { useMemo, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Label from "@/components/form/Label";
import TextArea from "@/components/form/input/TextArea";
import type { ReturnItem, AdminSetApprovedItemsPayload } from "../types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: ReturnItem[];
  onConfirm: (payload: AdminSetApprovedItemsPayload) => void;
  isLoading?: boolean;
}

export default function ApprovedItemsDialog({
  isOpen,
  onClose,
  items,
  onConfirm,
  isLoading,
}: Props) {
  const [draft, setDraft] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState("");

  const effectiveItems = useMemo(
    () =>
      items.map((it) => ({
        ...it,
        approvedQuantity:
          draft[it.productId] ??
          it.approvedQuantity ??
          it.returnQuantity,
      })),
    [items, draft],
  );

  const handleClose = () => {
    if (isLoading) return;
    setDraft({});
    setMessage("");
    setNotes("");
    onClose();
  };

  const handleSubmit = () => {
    onConfirm({
      items: effectiveItems.map((it) => ({
        productId: it.productId,
        approvedQuantity: Number(it.approvedQuantity ?? 0),
      })),
      message: message.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="max-w-[720px] p-6 lg:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Override Approved Quantity
      </h4>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        Set jumlah per item yang akan di-refund. 0 = item tidak di-refund.
        Tidak boleh melebihi return quantity.
      </p>

      <div className="mt-6 space-y-3">
        {effectiveItems.map((it) => (
          <div
            key={it.productId}
            className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-white/[0.05]"
          >
            <div className="min-w-0 pr-3">
              <p className="truncate text-theme-sm font-medium text-gray-800 dark:text-white/90">
                {it.name}
              </p>
              <p className="text-theme-xs text-gray-500">
                Claim: {it.returnQuantity} / Ordered: {it.originalQuantity}
              </p>
            </div>
            <input
              type="number"
              min={0}
              max={it.returnQuantity}
              value={it.approvedQuantity ?? 0}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  [it.productId]: Math.max(
                    0,
                    Math.min(Number(e.target.value), it.returnQuantity),
                  ),
                }))
              }
              className="h-10 w-24 rounded-lg border border-gray-300 px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
            />
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <Label>Pesan (opsional)</Label>
          <TextArea rows={3} value={message} onChange={setMessage} />
        </div>
        <div>
          <Label>Catatan internal (opsional)</Label>
          <TextArea rows={2} value={notes} onChange={setNotes} />
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? "Saving…" : "Save Approved Items"}
        </Button>
      </div>
    </Modal>
  );
}
