import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Store as StoreIcon, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { serulaService, isUsingDemoMode } from '@/services/serulaService';
import { demoStore } from '@/services/demoStore';

export function OwnerOverviewPage() {
  const { session } = useAuth();
  const { t, lang } = useLanguage();
  const isAr = lang === 'ar';
  const navigate = useNavigate();

  const storesQuery = useQuery({
    queryKey: ['stores', session?.company],
    queryFn: () => serulaService.getStores(),
  });

  const peopleQuery = useQuery({
    queryKey: ['people', 'ALL', session?.company],
    queryFn: () => serulaService.getPeople(''),
  });

  const stores = storesQuery.data ?? [];
  const people = (peopleQuery.data ?? []).filter((p) => p.active !== false);
  const pendingCorrections = isUsingDemoMode()
    ? demoStore.getCorrections().filter((c) => c.approved_event === null && !c.superseded).length
    : 0;

  const working = people.filter((p) => p.liveStatus === 'working').length;
  const onBreak = people.filter((p) => p.liveStatus === 'on_break').length;
  const late = people.filter((p) => p.liveStatus === 'late').length;
  const onLeave = people.filter((p) => p.liveStatus === 'on_leave').length;

  return (
    <div className="pb-6">
      <PageHeader
        title={t.nav.owner.overview}
        subtitle={`${session?.companyName ?? 'Serula'} · ${stores.length} ${isAr ? 'متاجر' : 'Mağaza'}`}
      />

      <div className="space-y-4 px-4 pt-4">
        {storesQuery.isLoading || peopleQuery.isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <>
            <StatusCard
              title={isAr ? 'ملخص الشركة (اليوم)' : 'Şirket Özeti (Bugün)'}
              badgeText={isAr ? 'الحالة المباشرة' : 'Canlı Durum'}
              tone="info"
            >
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-[var(--bg-app)] p-2.5">
                  <p className="text-lg font-bold">{stores.length}</p>
                  <p className="text-[var(--text-secondary)]">{isAr ? 'المتاجر' : 'Mağaza'}</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-app)] p-2.5">
                  <p className="text-lg font-bold">{people.length}</p>
                  <p className="text-[var(--text-secondary)]">{isAr ? 'الموظفون' : 'Çalışan'}</p>
                </div>
                <div className="rounded-xl bg-[var(--status-success-bg)] p-2.5 text-[var(--status-success)]">
                  <p className="text-lg font-bold">{working}</p>
                  <p>{isAr ? 'نشط' : 'Aktif'}</p>
                </div>
                <div className="rounded-xl bg-[var(--status-warning-bg)] p-2.5 text-[var(--status-warning)]">
                  <p className="text-lg font-bold">{onBreak}</p>
                  <p>{t.liveStatus.on_break}</p>
                </div>
                <div className="rounded-xl bg-[var(--status-error-bg)] p-2.5 text-[var(--status-error)]">
                  <p className="text-lg font-bold">{late}</p>
                  <p>{t.liveStatus.late}</p>
                </div>
                <div className="rounded-xl bg-[var(--status-info-bg)] p-2.5 text-[var(--status-info)]">
                  <p className="text-lg font-bold">{onLeave}</p>
                  <p>{t.liveStatus.on_leave}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-[var(--bg-app)] px-3 py-2 text-xs">
                <span className="text-[var(--text-secondary)]">
                  {isAr ? 'موافقات معلقة / سجلات ناقصة' : 'Bekleyen Onay / Eksik Kayıt'}
                </span>
                <span className="font-bold text-[var(--status-warning)]">{pendingCorrections}</span>
              </div>
            </StatusCard>

            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {isAr ? 'بطاقات المتاجر' : 'Mağaza Kartları'}
              </h2>
              {stores.map((st) => {
                const stPeople = people.filter((p) => p.storeId === st.id);
                const stWorking = stPeople.filter((p) => p.liveStatus === 'working').length;
                const stBreak = stPeople.filter((p) => p.liveStatus === 'on_break').length;
                const stLate = stPeople.filter((p) => p.liveStatus === 'late').length;
                const minStaff = st.minStaff ?? 3;
                const occupancy = Math.min(100, Math.round(((stWorking + stBreak) / minStaff) * 100));

                return (
                  <StatusCard
                    key={st.id}
                    title={st.name}
                    badgeText={st.active !== false ? (isAr ? 'مفتوح' : 'Açık') : isAr ? 'معطل' : 'Pasif'}
                    badgeIcon={<StoreIcon className="h-3.5 w-3.5" />}
                    tone={st.active !== false ? 'success' : 'neutral'}
                  >
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-[var(--text-secondary)]">
                        <span>
                          {isAr ? 'المدير:' : 'Müdür:'}{' '}
                          {st.managerName ?? (isAr ? 'غير معين' : 'Atanmadı')}
                        </span>
                        <span>
                          {isAr ? `الإشغال: %${occupancy}` : `Doluluk: %${occupancy}`}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 text-center">
                        <div className="rounded-lg bg-[var(--bg-app)] py-1.5">
                          <p className="font-bold">{stPeople.length}</p>
                          <p className="text-[10px] text-[var(--text-secondary)]">
                            {isAr ? 'الإجمالي' : 'Toplam'}
                          </p>
                        </div>
                        <div className="rounded-lg bg-[var(--bg-app)] py-1.5">
                          <p className="font-bold text-[var(--status-success)]">{stWorking}</p>
                          <p className="text-[10px] text-[var(--text-secondary)]">
                            {t.liveStatus.working}
                          </p>
                        </div>
                        <div className="rounded-lg bg-[var(--bg-app)] py-1.5">
                          <p className="font-bold text-[var(--status-warning)]">{stBreak}</p>
                          <p className="text-[10px] text-[var(--text-secondary)]">
                            {t.liveStatus.on_break}
                          </p>
                        </div>
                        <div className="rounded-lg bg-[var(--bg-app)] py-1.5">
                          <p className="font-bold text-[var(--status-error)]">{stLate}</p>
                          <p className="text-[10px] text-[var(--text-secondary)]">
                            {isAr ? 'متأخر' : 'Geç'}
                          </p>
                        </div>
                      </div>
                      {st.verified === 0 && (
                        <p className="flex items-center gap-1 text-[11px] text-[var(--status-warning)]">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          {isAr
                            ? 'دبوس الموقع بانتظار التحقق الميداني'
                            : 'Konum pini saha doğrulaması bekliyor'}
                        </p>
                      )}
                      <ActionButton
                        variant="secondary"
                        size="sm"
                        fullWidth
                        onClick={() => navigate('/owner/stores')}
                      >
                        {isAr ? 'الانتقال للتفاصيل' : 'Detaya Git'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </ActionButton>
                    </div>
                  </StatusCard>
                );
              })}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
