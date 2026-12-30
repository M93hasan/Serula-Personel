import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { EmployeeAvatar } from '@/components/shared/EmployeeAvatar';
import { SearchInput, FilterPanel } from '@/components/forms/FormControls';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { EmptyState, LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useAuth } from '@/app/AuthContext';
import { serulaService, isUsingDemoMode } from '@/services/serulaService';
import { demoStore } from '@/services/demoStore';
import type { PersonDto } from '@/types/api';

type DetailTab = 'general' | 'shifts' | 'timesheet' | 'leaves' | 'payroll' | 'advances' | 'docs' | 'audit';

export function OwnerStaffPage() {
  const { session } = useAuth();
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('ALL');
  const [activeFilter, setActiveFilter] = useState('active');
  const [selectedPerson, setSelectedPerson] = useState<PersonDto | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>('general');

  const peopleQuery = useQuery({
    queryKey: ['people', 'ALL', session?.company],
    queryFn: () => serulaService.getPeople(''),
  });

  const filtered = (peopleQuery.data ?? []).filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchStore = storeFilter === 'ALL' || p.storeId === storeFilter || p.tempStoreId === storeFilter;
    const matchActive =
      activeFilter === 'all' ||
      (activeFilter === 'active' ? p.active !== false : p.active === false);
    return matchSearch && matchStore && matchActive;
  });

  const auditLogs = isUsingDemoMode() ? demoStore.getAuditLogs() : [];
  const payrollList = isUsingDemoMode() && session?.payroll ? demoStore.getPayroll() : [];
  const docs = isUsingDemoMode() ? demoStore.getDocuments() : [];

  return (
    <div className="pb-6">
      <PageHeader title="Personel Yönetimi" subtitle="Tüm mağazalar · Geçmiş kayıtlar korunur" />

      <div className="space-y-3 px-4 pt-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Ad, soyad ile ara..." />

        <FilterPanel
          ariaLabel="Mağaza filtresi"
          value={storeFilter}
          onChange={setStoreFilter}
          options={[
            { value: 'ALL', label: 'Tümü' },
            { value: 'DAH-IRB', label: 'Irbid' },
            { value: 'DAH-MEC', label: 'Mecca Mall' },
            { value: 'DAH-ABD', label: 'Abdali Mall' },
          ]}
        />

        <FilterPanel
          ariaLabel="Aktiflik filtresi"
          value={activeFilter}
          onChange={setActiveFilter}
          options={[
            { value: 'active', label: 'Aktif' },
            { value: 'inactive', label: 'İşten Ayrılan' },
            { value: 'all', label: 'Hepsi' },
          ]}
        />

        {peopleQuery.isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <EmptyState title="Eşleşen personel yok" />
        ) : (
          <div className="space-y-2">
            {filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPerson(p);
                  setDetailTab('general');
                }}
                className="flex w-full items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 text-left hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <EmployeeAvatar name={p.name} size="md" />
                <div className="min-w-0 flex-1 text-xs">
                  <p className="truncate text-sm font-bold">{p.name}</p>
                  <p className="text-[var(--text-secondary)]">
                    {p.title ?? 'Personel'} · {p.storeId}
                    {p.tempStoreId ? ` (Geçici: ${p.tempStoreId})` : ''}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--text-secondary)] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      <BottomSheet
        open={selectedPerson !== null}
        onClose={() => setSelectedPerson(null)}
        title={selectedPerson?.name ?? 'Personel Detayı'}
      >
        {selectedPerson && (
          <div className="space-y-3 text-xs">
            <FilterPanel
              ariaLabel="Personel detay sekmeleri"
              value={detailTab}
              onChange={(v) => setDetailTab(v as DetailTab)}
              options={[
                { value: 'general', label: 'Genel' },
                { value: 'shifts', label: 'Vardiyalar' },
                { value: 'timesheet', label: 'Puantaj' },
                { value: 'leaves', label: 'İzinler' },
                { value: 'payroll', label: 'Maaşlar' },
                { value: 'advances', label: 'Avanslar' },
                { value: 'docs', label: 'Belgeler' },
                { value: 'audit', label: 'Geçmiş' },
              ]}
            />

            {detailTab === 'general' && (
              <StatusCard>
                <div className="space-y-1.5">
                  <p><span className="text-[var(--text-secondary)]">Personel No:</span> {selectedPerson.id}</p>
                  <p><span className="text-[var(--text-secondary)]">Görev:</span> {selectedPerson.title ?? 'Personel'}</p>
                  <p><span className="text-[var(--text-secondary)]">Mağaza:</span> {selectedPerson.storeId}</p>
                  {selectedPerson.tempStoreId && (
                    <p><span className="text-[var(--text-secondary)]">Geçici Görev:</span> {selectedPerson.tempStoreId} ({selectedPerson.tempAssignmentRange})</p>
                  )}
                  <p><span className="text-[var(--text-secondary)]">Haftalık Süre:</span> {selectedPerson.weeklyHours ?? 48} saat</p>
                  <p><span className="text-[var(--text-secondary)]">İşe Giriş:</span> {selectedPerson.hireDate ?? '—'}</p>
                  <p><span className="text-[var(--text-secondary)]">Durum:</span> {selectedPerson.active === false ? 'İşten Ayrıldı (Arşiv)' : 'Aktif'}</p>
                </div>
              </StatusCard>
            )}

            {detailTab === 'shifts' && (
              <StatusCard title="Vardiya Özeti">
                <p>Planlanan vardiya: {selectedPerson.shiftLabel ?? '10:00–18:00'}</p>
              </StatusCard>
            )}

            {detailTab === 'timesheet' && (
              <StatusCard title="Puantaj Özeti">
                <p>Bugün çalışma: {Math.round((selectedPerson.workedMs ?? 0) / 3600000)} saat</p>
              </StatusCard>
            )}

            {detailTab === 'leaves' && (
              <StatusCard title="İzin Bakiyesi">
                <p>Kalan yıllık izin: 11 gün · Kullanılan: 3 gün</p>
              </StatusCard>
            )}

            {detailTab === 'payroll' && (
              <StatusCard title="Onaylı Maaş">
                {payrollList.find((p) => p.personId === selectedPerson.id) ? (
                  <p>
                    Onaylı Net:{' '}
                    {payrollList.find((p) => p.personId === selectedPerson.id)?.approvedNet.toFixed(2)}{' '}
                    JOD
                  </p>
                ) : (
                  <p className="text-[var(--text-secondary)]">Bu dönem için onaylı kayıt yok.</p>
                )}
              </StatusCard>
            )}

            {detailTab === 'advances' && (
              <StatusCard title="Avans Kayıtları">
                <p className="text-[var(--text-secondary)]">Avans hareketleri ödeme geçmişinde listelenir.</p>
              </StatusCard>
            )}

            {detailTab === 'docs' && (
              <StatusCard title="Personel Belgeleri">
                {docs.map((d) => (
                  <p key={d.id} className="py-1">• {d.title} ({d.sizeLabel})</p>
                ))}
              </StatusCard>
            )}

            {detailTab === 'audit' && (
              <StatusCard title="İşlem Geçmişi">
                {auditLogs.slice(0, 3).map((a) => (
                  <p key={a.id} className="py-1">• {a.action}: {a.target}</p>
                ))}
              </StatusCard>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
