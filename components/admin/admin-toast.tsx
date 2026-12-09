"use client";

import { createContext, useContext, useState, useCallback, useRef, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";

export type ToastType = "success" | "error";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

export interface ToastParams {
  title: string;
  description?: string;
  message?: string;
  variant?: ToastType | string;
  type?: ToastType;
}

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
}

interface ToastContextType {
  showToast: (params: { type: ToastType; title: string; message?: string }) => void;
  toast: (params: ToastParams) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  confirm: (options: string | ConfirmOptions) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function AdminToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const confirmResolver = useRef<((value: boolean) => void) | null>(null);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type, title, message }: { type: ToastType; title: string; message?: string }) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev.slice(-2), { id, type, title, message }]); // keep max 3

      setTimeout(() => {
        removeToast(id);
      }, 3000);
    },
    [removeToast]
  );

  const success = useCallback(
    (title: string, message?: string) => showToast({ type: "success", title, message }),
    [showToast]
  );

  const error = useCallback(
    (title: string, message?: string) => showToast({ type: "error", title, message }),
    [showToast]
  );

  const toast = useCallback(
    ({ title, description, message, variant, type }: ToastParams) => {
      const toastType: ToastType = (type || variant) === "error" ? "error" : "success";
      showToast({ type: toastType, title, message: description || message });
    },
    [showToast]
  );

  const confirm = useCallback((options: string | ConfirmOptions): Promise<boolean> => {
    const normalized: ConfirmOptions =
      typeof options === "string" ? { message: options } : options;
    return new Promise<boolean>((resolve) => {
      if (confirmResolver.current) {
        confirmResolver.current(false);
      }
      confirmResolver.current = resolve;
      setConfirmState(normalized);
    });
  }, []);

  const handleConfirmResult = useCallback((result: boolean) => {
    confirmResolver.current?.(result);
    confirmResolver.current = null;
    setConfirmState(null);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, toast, success, error, confirm }}>
      {children}

      {/* Accessible Confirmation Modal */}
      <AnimatePresence>
        {confirmState && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-confirm-title"
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.16 }}
              className="w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-2xl space-y-4"
            >
              <div className="space-y-1.5">
                <h2 id="admin-confirm-title" className="text-h3 font-bold text-foreground">
                  {confirmState.title || "Confirm Action"}
                </h2>
                <p className="text-small text-muted leading-relaxed">
                  {confirmState.message}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleConfirmResult(false)}
                  className="px-4 py-2 text-small font-medium rounded-lg border border-border bg-surface hover:bg-surface-overlay text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => handleConfirmResult(true)}
                  className={`px-4 py-2 text-small font-semibold rounded-lg transition-colors ${
                    confirmState.destructive !== false
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "bg-foreground text-background hover:opacity-90"
                  }`}
                >
                  {confirmState.confirmLabel || "Confirm"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Right Toast Notification Container */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 md:top-6 md:right-6 z-[9999] flex flex-col space-y-2 pointer-events-none max-w-[calc(100vw-2rem)] sm:max-w-xs"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="pointer-events-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-border bg-background/95 backdrop-blur-md shadow-xl text-small text-foreground select-none"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {toast.type === "success" ? (
                  <div className="h-6 w-6 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-circle-check h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  </div>
                ) : (
                  <div className="h-6 w-6 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-circle-xmark h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-small font-semibold leading-tight text-foreground truncate">
                    {toast.title}
                  </p>
                  {toast.message && (
                    <p className="text-caption text-muted leading-tight truncate mt-0.5">
                      {toast.message}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => removeToast(toast.id)}
                className="text-muted hover:text-foreground p-0.5 rounded-md transition-colors shrink-0"
                aria-label="Dismiss notification"
              >
                <i className="fa-solid fa-xmark h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useAdminToast() {
  const context = useContext(ToastContext);
  if (!context) {
    // Fallback stub if used outside provider
    return {
      showToast: () => {},
      toast: () => {},
      success: () => {},
      error: () => {},
      confirm: async () => false,
    };
  }
  return context;
}
