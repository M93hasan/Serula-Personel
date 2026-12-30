import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export function DatePicker({
  id,
  label,
  value,
  onChange,
  min,
  max,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  min?: string;
  max?: string;
}) {
  return (
    <label htmlFor={id} className="block space-y-1">
      <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm text-[var(--text-primary)]"
      />
    </label>
  );
}

export function TimePicker({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <label htmlFor={id} className="block space-y-1">
      <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
      <input
        id={id}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm text-[var(--text-primary)]"
      />
    </label>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Ara...',
  label = 'Arama',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <div className="relative flex items-center">
      <Search className="pointer-events-none absolute start-3 h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
      <label className="sr-only" htmlFor="search-input">
        {label}
      </label>
      <input
        id="search-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] ps-9 pe-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
      />
    </div>
  );
}

export interface FilterChip {
  value: string;
  label: string;
}

export function FilterPanel({
  options,
  value,
  onChange,
  ariaLabel = 'Filtreler',
}: {
  options: FilterChip[];
  value: string;
  onChange: (val: string) => void;
  ariaLabel?: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex gap-1.5 overflow-x-auto pb-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer',
              active
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
