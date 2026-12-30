import { MapPin } from 'lucide-react';
import { useLanguage } from '@/app/LanguageContext';
import type { StoreDto } from '@/types/api';

interface StoreSelectorProps {
  stores: StoreDto[];
  value: string;
  onChange: (storeId: string) => void;
  includeAllOption?: boolean;
  label?: string;
}

export function StoreSelector({
  stores,
  value,
  onChange,
  includeAllOption = false,
  label,
}: StoreSelectorProps) {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const resolvedLabel = label ?? (isAr ? 'اختر المتجر' : 'Mağaza seçin');

  return (
    <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5">
      <MapPin className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
      <label className="sr-only" htmlFor="store-selector">
        {resolvedLabel}
      </label>
      <select
        id="store-selector"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[36px] w-full bg-transparent text-sm font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
      >
        {includeAllOption && <option value="ALL">{isAr ? 'جميع المتاجر' : 'Tüm Mağazalar'}</option>}
        {stores.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} {s.verified === 0 ? (isAr ? '(الموقع غير مؤكد)' : '(Konum Onaysız)') : ''}
          </option>
        ))}
      </select>
    </div>
  );
}
