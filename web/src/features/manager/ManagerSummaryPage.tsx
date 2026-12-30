import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckSquare, Users, Lock } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { StoreSelector } from '@/components/shared/StoreSelector';
import { ActionButton } from '@/components/ui/ActionButton';
import { LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useAuth } from '@/app/AuthContext';
import { serulaService } from '@/services/serulaService';

export function ManagerSummaryPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [storeId, setStoreId] = useState('');

  const storesQuery = useQuery({
    queryKey: ['stores', session?.company],
    queryFn: () => serulaService.getStores(),
  });

  const stores = storesQuery.data ?? [];
  const activeStoreId = storeId || stores[0]?.id || session?.authorizedStores?.[0] || 'DAH-MEC';
  const activeStore = stores.find((s) => s.id === activeStoreId);

  const peopleQuery = useQuery({
    queryKey: ['people', activeStoreId],
    queryFn: () => serulaService.getPeople(activeStoreId),
    enabled: !!activeStoreId,
  });

  const correctionsQuery = useQuery({
    queryKey: ['corrections', activeStoreId],
    queryFn: () => serulaService.getCorrections(activeStoreId),
    enabled: !!activeStoreId,
  });

  const people = peopleQuery.data ?? [];
  const pendingCorrections = (correctionsQuery.data ?? []).filter(
    (c) => c.approved_event === null && !c.superseded,
  );

  const counts = {
    total: people.length,
    working: people.filter((p) => p.liveStatus === 'working').length,
    onBreak: people.filter((p) => p.liveStatus === 'on_break').length,
    late: people.filter((p) => p.liveStatus === 'late').length,
    expected: people.filter((p) => p.liveStatus === 'expected').length,
    onLeave: people.filter((p) => p.liveStatus === 'on_leave').length,
  };

  return (
    <div className="pb-6">
      <PageHeader
        title="Müdür Özeti"
        subtitle={activeStore?.name ?? 'Yetkili Mağaza'}
      />

      <div className="space-y-4 px-4 pt-4">
        {stores.length > 0 && (
          <StoreSelector
            stores={stores}
            value={activeStoreId}
            onChange={setStoreId}
          />
        )}

        {peopleQuery.isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          <>
            <StatusCard
              title="Günlük Personel Özeti"
              badgeText={`Min. Kadro: ${activeStore?.minStaff ?? 4}`}
              tone="info"
            >
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-[var(--bg-app)] p-2.5">
                  <p className="text-lg font-bold">{counts.total}</p>
                  <p className="text-[var(--text-secondary)]">Toplam</p>
                </div>
                <div className="rounded-xl bg-[var(--status-success-bg)] p-2.5 text-[var(--status-success)]">
                  <p className="text-lg font-bold">{counts.working}</p>
                  <p>Çalışıyor</p>
                </div>
                <div className="rounded-xl bg-[var(--status-warning-bg)] p-2.5 text-[var(--status-warning)]">
                  <p className="text-lg font-bold">{counts.onBreak}</p>
                  <p>Molada</p>
                </div>
                <div className="rounded-xl bg-[var(--status-error-bg)] p-2.5 text-[var(--status-error)]">
                  <p className="text-lg font-bold">{counts.late}</p>
                  <p>Geç Kaldı</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-app)] p-2.5">
                  <p className="text-lg font-bold">{counts.expected}</p>
                  <p className="text-[var(--text-secondary)]">Bekleniyor</p>
                </div>
                <div className="rounded-xl bg-[var(--status-info-bg)] p-2.5 text-[var(--status-info)]">
                  <p className="text-lg font-bold">{counts.onLeave}</p>
                  <p>İzinli</p>
                </div>
              </div>
              <ActionButton
                variant="secondary"
                size="sm"
                fullWidth
                className="mt-3"
                onClick={() => navigate('/manager/staff')}
              >
                <Users className="h-4 w-4" />
                Canlı Personel Durumunu Gör
              </ActionButton>
            </StatusCard>

            <StatusCard
              title="Bekleyen Onaylar"
              badgeText={`${pendingCorrections.length} Bekliyor`}
              tone={pendingCorrections.length > 0 ? 'warning' : 'neutral'}
            >
              {pendingCorrections.length > 0 ? (
                <div className="space-y-2 text-xs">
                  {pendingCorrections.slice(0, 2).map((c) => (
                    <div key={c.id} className="rounded-xl bg-[var(--bg-app)] p-2.5">
                      <p className="font-semibold">{c.personName ?? c.person}</p>
                      <p className="mt-0.5 text-[var(--text-secondary)]">{c.reason}</p>
                    </div>
                  ))}
                  <ActionButton
                    fullWidth
                    size="sm"
                    onClick={() => navigate('/manager/approvals')}
                  >
                    <CheckSquare className="h-4 w-4" />
                    Onay Merkezine Git
                  </ActionButton>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">Bekleyen onay bulunmuyor.</p>
              )}
            </StatusCard>

            {!session?.payroll && (
              <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                <Lock className="h-4 w-4 shrink-0" />
                <span>Ek maaş yetkisi tanımlı olmadığından ücret verileri gizlidir.</span>
              </div>
            )}

            {activeStore?.verified === 0 && (
              <div className="flex items-center gap-2 rounded-2xl border border-[var(--status-warning)]/30 bg-[var(--status-warning-bg)] px-3.5 py-2.5 text-xs text-[var(--status-warning)]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Bu mağazanın GPS pini henüz sahada doğrulanmamıştır.</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
