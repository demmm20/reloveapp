import { CreateToast, ToastOptionType } from "@/context/ToastContex";

// Internal reference to the toast handler function
let toastFn: ((data: CreateToast) => void) | null = null;

/**
 * Register the toast handler function (usually from ToastProvider).
 */
export const setToast = (fn: typeof toastFn) => {
  toastFn = fn;
};

/**
 * Show a toast notification globally from anywhere in the app.
 */
export const showGlobalToast = (data: ToastOptionType) => {
  toastFn?.(data);
};
