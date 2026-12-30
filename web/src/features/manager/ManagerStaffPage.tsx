import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Coffee, Clock, AlertCircle, CalendarOff, LogOut } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { EmployeeAvatar } from '@/components/shared/EmployeeAvatar';
import { SearchInput, FilterPanel } from '@/components/forms/FormControls';
import { EmptyState, LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useAuth } from '@/app/AuthContext';
import { serulaService } from '@/services/serulaService';
import { formatDurationMs, formatTimeTR } from '@/lib/utils';
import type { PersonDto } from '@/types/api';

const statusMeta: Record<
  NonNullable<PersonDto['liveStatus']>,
  { label: string; tone: 'success' | 'warning' | 'error' | 'info' | 'neutral'; icon: typeof CheckCircle2 }
> = {
  working: { label: 'Çalışıyor', tone: 'success', icon: CheckCircle2 },
  on_break: { label: 'Molada', tone: 'warning', icon: Coffee },
  late: { label: 'Geç Kaldı', tone: 'error', icon: AlertCircle },
  on_leave: { label: 'İzinli', tone: 'info', icon: CalendarOff },
  expected: { label: 'Bekleniyor', tone: 'neutral', icon: Clock },
  clocked_out: { label: 'Çıkış Yaptı', tone: 'info', icon: LogOut },
};

export function ManagerStaffPage() {
  const { session } = useAuth();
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
      <PageHeader title="Canlı Personel Durumu" subtitle={`${storeId} · Giriş kayıtlarına dayalı`} />

      <div className="space-y-3 px-4 pt-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Personel ara..." />
        <FilterPanel
          ariaLabel="Durum filtresi"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'Tümü' },
            { value: 'working', label: 'Çalışıyor' },
            { value: 'on_break', label: 'Molada' },
            { value: 'late', label: 'Geç Kaldı' },
            { value: 'expected', label: 'Bekleniyor' },
            { value: 'on_leave', label: 'İzinli' },
          ]}
        />

        {peopleQuery.isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <EmptyState title="Personel bulunamadı" />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((p) => {
              const meta = statusMeta[p.liveStatus ?? 'expected'];
              const Icon = meta.icon;
              return (
                <StatusCard
                  key={p.id}
                  badgeText={meta.label}
                  badgeIcon={<Icon className="h-3.5 w-3.5" />}
                  tone={meta.tone}
                >
                  <div className="flex items-center gap-3">
                    <EmployeeAvatar name={p.name} size="md" />
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="truncate text-sm font-bold">{p.name}</p>
                      <p className="text-[var(--text-secondary)]">
                        {p.title ?? 'Personel'} · Vardiya: {p.shiftLabel ?? '10:00–18:00'}
                      </p>
                      <p className="mt-1 text-[var(--text-secondary)]">
                        Giriş: {p.actualStartMs ? formatTimeTR(p.actualStartMs) : '—'} · Çalışma:{' '}
                        {formatDurationMs(p.workedMs ?? 0)} · Mola:{' '}
                        {formatDurationMs(p.breakMs ?? 0)}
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
