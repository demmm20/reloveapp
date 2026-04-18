"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Label from "@/components/form/Label";
import TextArea from "@/components/form/input/TextArea";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: { message: string; notes?: string }) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  confirmTone?: "primary" | "success" | "danger" | "neutral";
  isLoading?: boolean;
  requireMessage?: boolean;
  messagePlaceholder?: string;
}

const toneToVariant = (
  tone: Props["confirmTone"],
): "primary" | "outline" => {
  // The tailadmin Button only has primary/outline; "danger"/"success" tones
  // are communicated by the dialog title + description. Keep button consistent.
  return tone === "neutral" ? "outline" : "primary";
};

export default function ActionDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  confirmTone = "primary",
  isLoading = false,
  requireMessage = true,
  messagePlaceholder = "Tulis pesan yang akan dilihat buyer/seller…",
}: Props) {
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState("");

  const handleClose = () => {
    if (isLoading) return;
    setMessage("");
    setNotes("");
    onClose();
  };

  const handleSubmit = () => {
    if (requireMessage && !message.trim()) return;
    onConfirm({ message: message.trim(), notes: notes.trim() || undefined });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="max-w-[600px] p-6 lg:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        {title}
      </h4>
      {description && (
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}

      <div className="mt-6 space-y-4">
        <div>
          <Label>
            Pesan ke buyer/seller
            {requireMessage && <span className="text-error-500"> *</span>}
          </Label>
          <TextArea
            rows={4}
            value={message}
            onChange={setMessage}
            placeholder={messagePlaceholder}
          />
        </div>
        <div>
          <Label>Catatan internal (opsional)</Label>
          <TextArea
            rows={3}
            value={notes}
            onChange={setNotes}
            placeholder="Catatan internal admin — tidak dilihat buyer/seller."
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          variant={toneToVariant(confirmTone)}
          onClick={handleSubmit}
          disabled={isLoading || (requireMessage && !message.trim())}
        >
          {isLoading ? "Processing…" : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
