import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomNavigation, type NavTabItem } from '@/components/navigation/BottomNavigation';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { isDemoModeAvailable } from '@/services/serulaService';
import type { UserRole } from '@/types/api';

interface MobileShellProps {
  children: React.ReactNode;
  navItems?: NavTabItem[];
}

export function MobileShell({ children, navItems }: MobileShellProps) {
  const { isDemo, session, switchDemoRole } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const showDemoSwitcher = isDemo && isDemoModeAvailable() && session;

  return (
    <div className="min-h-dvh w-full sm:flex sm:items-center sm:justify-center sm:py-4 sm:px-4">
      <div
        data-testid="mobile-shell"
        className="relative flex min-h-dvh w-full flex-col bg-[var(--bg-app)] text-[var(--text-primary)] sm:min-h-[780px] sm:max-h-[932px] sm:h-[92dvh] sm:max-w-[430px] sm:rounded-[40px] sm:border-[6px] sm:border-[#2C2D33] sm:shadow-2xl overflow-hidden"
      >
        {showDemoSwitcher && (
          <div
            data-testid="demo-banner"
            className="flex items-center justify-between gap-2 bg-[var(--status-warning-bg)] px-3 py-1.5 text-[11px] font-semibold text-[var(--status-warning)] border-b border-[var(--status-warning)]/20"
          >
            <span className="truncate">{t.demoBadge} · {session.companyName ?? session.company}</span>
            <label className="sr-only" htmlFor="demo-role-select">
              Demo rol değiştir
            </label>
            <select
              id="demo-role-select"
              value={session.role}
              onChange={(e) => {
                const nextRole = e.target.value as UserRole;
                void switchDemoRole(nextRole, session.company).then(() => {
                  navigate(`/${nextRole}`, { replace: true });
                });
              }}
              className="rounded-lg bg-[var(--bg-card)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] border border-[var(--border-subtle)] cursor-pointer"
            >
              <option value="employee">{t.roles.employee}</option>
              <option value="manager">{t.roles.manager}</option>
              <option value="owner">{t.roles.owner}</option>
              <option value="admin">{t.roles.admin}</option>
            </select>
          </div>
        )}

        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </main>

        {navItems && navItems.length > 0 && <BottomNavigation items={navItems} />}
      </div>
    </div>
  );
}
