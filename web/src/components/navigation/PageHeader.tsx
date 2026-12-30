import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '@/app/ThemeContext';
import { useLanguage } from '@/app/LanguageContext';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export function PageHeader({ title, subtitle, rightSlot }: PageHeaderProps) {
  const { theme, setTheme } = useTheme();
  const { t, lang, toggleLang } = useLanguage();

  const cycleTheme = () => {
    const next = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
    setTheme(next);
  };

  const themeLabel =
    theme === 'system' ? 'Sistem Teması' : theme === 'light' ? 'Açık Tema' : 'Koyu Tema';

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/95 px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight">{title}</h1>
          {subtitle && (
            <p className="truncate text-xs text-[var(--text-secondary)]">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {rightSlot}
          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === 'tr' ? 'Dil değiştir: العربية' : 'تغيير اللغة: Türkçe'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] px-2.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-muted)] cursor-pointer"
          >
            {t.langToggleLabel}
          </button>
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Tema değiştir: ${themeLabel}`}
            title={themeLabel}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {theme === 'light' ? (
              <Sun className="h-4 w-4" />
            ) : theme === 'dark' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Monitor className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
