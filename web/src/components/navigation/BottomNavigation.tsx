import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

export interface NavTabItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  end?: boolean;
}

export function BottomNavigation({ items }: { items: NavTabItem[] }) {
  return (
    <nav
      aria-label="Alt menü"
      className="sticky bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/95 pb-[env(safe-area-inset-bottom)]"
    >
      <div
        role="tablist"
        className="grid"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              role="tab"
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition-colors',
                  isActive
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {item.badge && item.badge > 0 ? (
                      <span
                        aria-label={`${item.badge} bildirim`}
                        className="absolute -end-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--status-error)] px-1 text-[10px] font-bold text-white"
                      >
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    ) : null}
                  </span>
                  <span className="truncate max-w-full" aria-current={isActive ? 'page' : undefined}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
