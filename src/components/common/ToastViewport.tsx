import clsx from "clsx";
import type { Toast } from "../../hooks/useToast";

export default function ToastViewport({
  items,
  onClose,
}: {
  items: Toast[];
  onClose: (id: string) => void;
}) {
  const toneClass = (v?: Toast["variant"]) =>
    clsx(
      "rounded-lg shadow-sm border px-3 py-2 max-w-xs bg-white dark:bg-white/[0.03] dark:border-gray-800",
      v === "error" &&
        "border-red-200 bg-red-50 dark:border-red-800/40 dark:bg-red-950/30",
      v === "success" &&
        "border-emerald-200 bg-emerald-50 dark:border-emerald-800/40 dark:bg-emerald-950/30",
      v === "warning" &&
        "border-amber-200 bg-amber-50 dark:border-amber-800/40 dark:bg-amber-950/30"
    );

  const glyph = (v?: Toast["variant"]) =>
    v === "success"
      ? "✅"
      : v === "error"
      ? "⛔️"
      : v === "warning"
      ? "⚠️"
      : "ℹ️";

  return (
    <div className="fixed z-[9999] top-4 right-4 space-y-2">
      {items.map((t) => (
        <div key={t.id} role="status" className={toneClass(t.variant)}>
          <div className="flex items-start gap-2">
            <span className="mt-0.5 text-sm">{glyph(t.variant)}</span>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-900 dark:text-white/90 truncate">
                {t.title}
              </div>
              {t.desc && (
                <div className="text-sm text-gray-600 dark:text-gray-300 break-words">
                  {t.desc}
                </div>
              )}
            </div>
            <button
              aria-label="Close"
              className="ml-1 text-sm opacity-60 hover:opacity-100"
              onClick={() => onClose(t.id)}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
