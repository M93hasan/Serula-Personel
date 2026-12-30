import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { useLanguage } from '@/app/LanguageContext';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-8 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-muted)] text-[var(--text-secondary)]">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold">{title}</p>
      {description && (
        <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-[260px]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  const { lang } = useLanguage();
  return (
    <div className="space-y-3" aria-busy="true" aria-label={lang === 'ar' ? 'جاري التحميل' : 'Yükleniyor'}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-20 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]"
        />
      ))}
    </div>
  );
}

export function ErrorState({
  title,
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  const { lang, t } = useLanguage();
  const resolvedTitle = title ?? (lang === 'ar' ? 'حدث خطأ' : 'Bir hata oluştu');

  return (
    <div
      role="alert"
      className="rounded-2xl border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] p-4 text-[var(--text-primary)]"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-error)]" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">{resolvedTitle}</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{message}</p>
          {onRetry && (
            <ActionButton
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={onRetry}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {t.actions.retry}
            </ActionButton>
          )}
        </div>
      </div>
    </div>
  );
}
