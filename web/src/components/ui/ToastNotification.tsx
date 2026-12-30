import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-3 inset-x-0 z-50 mx-auto flex max-w-[400px] flex-col gap-2 px-4 pt-[env(safe-area-inset-top)]"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={cn(
              'pointer-events-auto flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-sm font-medium shadow-lg border bg-[var(--bg-card)] text-[var(--text-primary)]',
              toast.type === 'success' && 'border-[var(--status-success)]/40',
              toast.type === 'warning' && 'border-[var(--status-warning)]/40',
              toast.type === 'error' && 'border-[var(--status-error)]/40',
              toast.type === 'info' && 'border-[var(--status-info)]/40',
            )}
          >
            {toast.type === 'success' && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-success)]" />
            )}
            {toast.type === 'warning' && (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--status-warning)]" />
            )}
            {toast.type === 'error' && (
              <XCircle className="h-4 w-4 shrink-0 text-[var(--status-error)]" />
            )}
            {toast.type === 'info' && (
              <Info className="h-4 w-4 shrink-0 text-[var(--status-info)]" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Bildirimi kapat"
              className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
