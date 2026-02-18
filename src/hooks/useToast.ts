import { useEffect, useState } from "react";

export type ToastVariant = "info" | "success" | "error" | "warning";

export type Toast = {
  id: string;
  title: string;
  desc?: string;
  variant?: ToastVariant;
  duration?: number; // auto-dismiss ms
};

// simple global store
let _toasts: Toast[] = [];
const _subs = new Set<() => void>();
const emit = () => _subs.forEach((fn) => fn());
const id = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);

export function push(t: Omit<Toast, "id"> & { id?: string }): string {
  const tid = t.id ?? id();
  _toasts = [..._toasts, { ...t, id: tid }];
  emit();
  if (t.duration && t.duration > 0) setTimeout(() => remove(tid), t.duration);
  return tid;
}
export function remove(id: string) {
  const next = _toasts.filter((t) => t.id !== id);
  if (next.length !== _toasts.length) {
    _toasts = next;
    emit();
  }
}
export function clear() {
  if (_toasts.length) {
    _toasts = [];
    emit();
  }
}

export const toast = {
  info: (title: string, desc?: string, duration = 3500) =>
    push({ title, desc, variant: "info", duration }),
  success: (title: string, desc?: string, duration = 3500) =>
    push({ title, desc, variant: "success", duration }),
  error: (title: string, desc?: string, duration = 4500) =>
    push({ title, desc, variant: "error", duration }),
  warning: (title: string, desc?: string, duration = 4000) =>
    push({ title, desc, variant: "warning", duration }),
  push,
  remove,
  clear,
};

export function useToast() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const rerender = () => setTick((x) => x + 1);
    _subs.add(rerender);
    return () => {
      _subs.delete(rerender); // <-- return void, not boolean
    };
  }, []);

  return {
    toasts: _toasts,
    push,
    remove,
    clear,
    info: toast.info, // alias
    success: toast.success,
    error: toast.error,
    warning: toast.warning,
  };
}

export default useToast;
