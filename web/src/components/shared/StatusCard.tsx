import React from 'react';
import { cn } from '@/lib/utils';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'error' | 'info';

interface StatusCardProps {
  title?: string;
  badgeText?: string;
  badgeIcon?: React.ReactNode;
  tone?: StatusTone;
  children: React.ReactNode;
  className?: string;
}

const badgeToneClasses: Record<StatusTone, string> = {
  neutral: 'bg-[var(--bg-muted)] text-[var(--text-secondary)]',
  success: 'bg-[var(--status-success-bg)] text-[var(--status-success)]',
  warning: 'bg-[var(--status-warning-bg)] text-[var(--status-warning)]',
  error: 'bg-[var(--status-error-bg)] text-[var(--status-error)]',
  info: 'bg-[var(--status-info-bg)] text-[var(--status-info)]',
};

export function StatusCard({
  title,
  badgeText,
  badgeIcon,
  tone = 'neutral',
  children,
  className,
}: StatusCardProps) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs',
        className,
      )}
    >
      {(title || badgeText) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h2>}
          {badgeText && (
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                badgeToneClasses[tone],
              )}
            >
              {badgeIcon}
              {badgeText}
            </span>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
