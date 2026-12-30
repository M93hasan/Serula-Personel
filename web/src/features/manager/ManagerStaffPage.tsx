import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Coffee, Clock, AlertCircle, CalendarOff, LogOut } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { EmployeeAvatar } from '@/components/shared/EmployeeAvatar';
import { SearchInput, FilterPanel } from '@/components/forms/FormControls';
import { EmptyState, LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { serulaService } from '@/services/serulaService';
import { formatDurationMs, formatTimeTR } from '@/lib/utils';
import type { PersonDto } from '@/types/api';

const statusIcons: Record<NonNullable<PersonDto['liveStatus']>, { tone: 'success' | 'warning' | 'error' | 'info' | 'neutral'; icon: typeof CheckCircle2 }> = {
  working: { tone: 'success', icon: CheckCircle2 },
  on_break: { tone: 'warning', icon: Coffee },
  late: { tone: 'error', icon: AlertCircle },
  on_leave: { tone: 'info', icon: CalendarOff },
  expected: { tone: 'neutral', icon: Clock },
  clocked_out: { tone: 'info', icon: LogOut },
};

export function ManagerStaffPage() {
  const { session } = useAuth();
  const { t, lang } = useLanguage();
  const isAr = lang === 'ar';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const storeId = session?.authorizedStores?.[0] ?? 'DAH-MEC';
  const peopleQuery = useQuery({
    queryKey: ['people', storeId],
    queryFn: () => serulaService.getPeople(storeId),
  });

  const filtered = (peopleQuery.data ?? []).filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.liveStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="pb-6">
      <PageHeader
        title={isAr ? 'حالة الموظفين المباشرة' : 'Canlı Personel Durumu'}
        subtitle={isAr ? `${storeId} · بناءً على سجلات الدخول` : `${storeId} · Giriş kayıtlarına dayalı`}
      />

      <div className="space-y-3 px-4 pt-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={isAr ? 'ابحث عن موظف...' : 'Personel ara...'}
        />
        <FilterPanel
          ariaLabel={isAr ? 'تصفية الحالة' : 'Durum filtresi'}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: isAr ? 'الكل' : 'Tümü' },
            { value: 'working', label: t.liveStatus.working },
            { value: 'on_break', label: t.liveStatus.on_break },
            { value: 'late', label: t.liveStatus.late },
            { value: 'expected', label: t.liveStatus.expected },
            { value: 'on_leave', label: t.liveStatus.on_leave },
          ]}
        />

        {peopleQuery.isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <EmptyState title={isAr ? 'لم يتم العثور على موظفين' : 'Personel bulunamadı'} />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((p) => {
              const statusKey = p.liveStatus ?? 'expected';
              const meta = statusIcons[statusKey];
              const Icon = meta.icon;
              return (
                <StatusCard
                  key={p.id}
                  badgeText={t.liveStatus[statusKey]}
                  badgeIcon={<Icon className="h-3.5 w-3.5" />}
                  tone={meta.tone}
                >
                  <div className="flex items-center gap-3">
                    <EmployeeAvatar name={p.name} size="md" />
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="truncate text-sm font-bold">{p.name}</p>
                      <p className="text-[var(--text-secondary)]">
                        {p.title ?? t.roles.employee} · {isAr ? 'المناوبة:' : 'Vardiya:'}{' '}
                        {p.shiftLabel ?? '10:00–18:00'}
                      </p>
                      <p className="mt-1 text-[var(--text-secondary)]">
                        {isAr ? 'الدخول:' : 'Giriş:'}{' '}
                        {p.actualStartMs ? formatTimeTR(p.actualStartMs) : '—'} ·{' '}
                        {isAr ? 'العمل:' : 'Çalışma:'} {formatDurationMs(p.workedMs ?? 0, lang)} ·{' '}
                        {isAr ? 'الاستراحة:' : 'Mola:'} {formatDurationMs(p.breakMs ?? 0, lang)}
                      </p>
                    </div>
                  </div>
                </StatusCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
