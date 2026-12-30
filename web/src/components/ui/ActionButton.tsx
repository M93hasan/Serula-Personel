import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

const variantClasses: Record<NonNullable<ActionButtonProps['variant']>, string> = {
  primary: 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] hover:opacity-95',
  secondary: 'bg-[var(--bg-muted)] text-[var(--text-primary)] hover:opacity-90 border border-[var(--border-subtle)]',
  success: 'bg-[var(--status-success)] text-white hover:opacity-95',
  warning: 'bg-[var(--status-warning)] text-white hover:opacity-95',
  danger: 'bg-[var(--status-error)] text-white hover:opacity-95',
  ghost: 'bg-transparent text-[var(--accent-primary)] hover:bg-[var(--bg-muted)]',
};

const sizeClasses: Record<NonNullable<ActionButtonProps['size']>, string> = {
  sm: 'min-h-[44px] px-3 text-sm rounded-xl',
  md: 'min-h-[46px] px-4 text-sm font-semibold rounded-xl',
  lg: 'min-h-[52px] px-5 text-base font-semibold rounded-2xl',
};

export function ActionButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type={props.type ?? 'button'}
      disabled={disabled || loading}
      aria-busy={loading ? 'true' : undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-opacity cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
