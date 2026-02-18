import { Modal } from "../../ui/modal";

export type ConfirmDeleteModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  deleting?: boolean;
};

export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  deleting,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-[460px] p-5 lg:p-7"
    >
      <h4 className="text-lg font-medium mb-2">Delete category?</h4>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        This action cannot be undone. If the category has children or is in use,
        the server may reject the deletion.
      </p>
      <div className="flex justify-end gap-2 mt-6">
        <button className="btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn !border-red-600 !text-red-600"
          onClick={onConfirm}
          disabled={!!deleting}
        >
          {deleting ? "Deleting…" : "Confirm delete"}
        </button>
      </div>
    </Modal>
  );
}
