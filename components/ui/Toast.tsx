"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";

export type ToastVariant = "success" | "info" | "error";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;

const VARIANT_STYLES: Record<ToastVariant, { dot: string; ring: string }> = {
  success: {
    dot: "bg-emerald-400",
    ring: "border-emerald-400/30",
  },
  info: {
    dot: "bg-accent",
    ring: "border-accent/30",
  },
  error: {
    dot: "bg-red-400",
    ring: "border-red-400/30",
  },
};

const MAX_VISIBLE_TOASTS = 3;
const TOAST_LIFETIME_MS = 3200;

/**
 * Access the toast dispatcher. Must be used inside <ToastProvider>.
 */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within <ToastProvider>");
  }
  return context;
}

/**
 * ToastProvider — sleek bottom-right notification stack.
 *
 * - Enters with a spring (stiffness 400, damping 30), exits fast.
 * - Never steals focus; the viewport is a polite live region so screen
 *   readers announce messages without interrupting the user.
 * - Auto-dismisses after a short lifetime; stacks max three at a time.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const dismissToast = useCallback((id: number) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      const id = ++idRef.current;
      setToasts((previous) => [
        ...previous.slice(-(MAX_VISIBLE_TOASTS - 1)),
        { id, message, variant },
      ]);
      window.setTimeout(() => dismissToast(id), TOAST_LIFETIME_MS);
    },
    [dismissToast],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ showToast }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col items-end gap-3"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const styles = VARIANT_STYLES[toast.variant];
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={SPRING}
                role="status"
                className={`pointer-events-auto flex w-full items-center gap-3 rounded-[10px] border bg-elevated/95 px-4 py-3 shadow-xl shadow-black/40 backdrop-blur-md ${styles.ring}`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${styles.dot}`}
                  aria-hidden="true"
                />
                <p className="flex-1 text-sm font-medium text-ink">
                  {toast.message}
                </p>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded-[6px] p-1 text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
