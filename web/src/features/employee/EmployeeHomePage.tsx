import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Play,
  Coffee,
  Square,
  MapPin,
  AlertTriangle,
  Clock,
  CheckCircle2,
  RefreshCw,
  FileEdit,
} from 'lucide-react';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { EmployeeAvatar } from '@/components/shared/EmployeeAvatar';
import { StoreSelector } from '@/components/shared/StoreSelector';
import { ActionButton } from '@/components/ui/ActionButton';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ErrorState, LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useToast } from '@/components/ui/ToastNotification';
import { useGeolocationPunch } from '@/hooks/useGeolocationPunch';
import { serulaService, isUsingDemoMode } from '@/services/serulaService';
import { demoStore, type GpsSimulationMode } from '@/services/demoStore';
import {
  formatDateTR,
  formatDurationMs,
  formatTimeTR,
  generateIdempotencyKey,
} from '@/lib/utils';
import type { PunchAction } from '@/types/api';

export function EmployeeHomePage() {
  const { session } = useAuth();
  const { t, lang } = useLanguage();
  const isAr = lang === 'ar';
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { busy, locating, lastFix, hasPendingRetry, executePunch } = useGeolocationPunch();

  const [selectedStore, setSelectedStore] = useState<string>('');
  const [gpsSheetOpen, setGpsSheetOpen] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [lastPunchAction, setLastPunchAction] = useState<PunchAction | null>(null);
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [correctionTime, setCorrectionTime] = useState('18:00');
  const [correctionReason, setCorrectionReason] = useState('');
  const [correctionSubmitting, setCorrectionSubmitting] = useState(false);

  const todayQuery = useQuery({
    queryKey: ['today', session?.id],
    queryFn: () => serulaService.getToday(),
  });

  const storesQuery = useQuery({
    queryKey: ['stores', session?.company],
    queryFn: () => serulaService.getStores(),
  });

  const correctionsQuery = useQuery({
    queryKey: ['corrections', session?.id],
    queryFn: () => serulaService.getCorrections(selectedStore || 'DAH-MEC'),
  });

  const stores = storesQuery.data ?? [];
  const today = todayQuery.data;
  const activeStoreId =
    selectedStore || today?.activeStore || today?.shifts[0]?.store || stores[0]?.id || 'DAH-MEC';
  const currentStore = stores.find((s) => s.id === activeStoreId);
  const primaryShift = today?.shifts[0];
  const nowMs = today?.serverTimeMs ?? Date.now();

  const workedMs =
    today?.actualStartMs && today.currentState !== 'not_started'
      ? Math.max(0, nowMs - today.actualStartMs - (today.totalBreakMs ?? 0))
      : 0;

  const plannedDurationMs = primaryShift ? primaryShift.ends - primaryShift.starts : 0;
  const remainingMs = Math.max(0, plannedDurationMs - workedMs);

  const statusBadge =
    today?.currentState === 'working'
      ? { text: t.liveStatus.working, tone: 'success' as const }
      : today?.currentState === 'on_break'
        ? { text: t.liveStatus.on_break, tone: 'warning' as const }
        : today?.currentState === 'clocked_out'
          ? { text: t.liveStatus.clocked_out, tone: 'info' as const }
          : { text: t.liveStatus.expected, tone: 'neutral' as const };

  const handleAction = async (action: PunchAction, isRetry = false) => {
    setGpsError(null);
    setLastPunchAction(action);
    if (action === 'start' || action === 'end') {
      setGpsSheetOpen(true);
    }

    const res = await executePunch(activeStoreId, action, isRetry);
    if (res.ok) {
      const label =
        action === 'start'
          ? `${t.actions.start} ✓`
          : action === 'pause'
            ? `${t.actions.pause} ✓`
            : action === 'resume'
              ? `${t.actions.resume} ✓`
              : `${t.actions.end} ✓`;
      showToast(label, 'success');
      setGpsSheetOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['today'] });
    } else {
      setGpsError(res.errorMessage ?? 'İşlem başarısız.');
      if (action !== 'start' && action !== 'end') {
        showToast(res.errorMessage ?? 'İşlem başarısız.', 'error');
      }
    }
  };

  const handleCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (correctionReason.trim().length < 5) {
      showToast('Lütfen en az 5 karakterlik gerekçe yazın.', 'warning');
      return;
    }
    setCorrectionSubmitting(true);
    try {
      const [hh, mm] = correctionTime.split(':').map(Number);
      const proposed = Date.UTC(2026, 11, 29, (hh || 18) - 3, mm || 0);
      await serulaService.postCorrection(
        { proposed, reason: correctionReason.trim() },
        generateIdempotencyKey(),
      );
      showToast('Gerekçeli düzeltme talebi gönderildi.', 'success');
      setCorrectionOpen(false);
      setCorrectionReason('');
      await queryClient.invalidateQueries({ queryKey: ['corrections'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Talep gönderilemedi.', 'error');
    } finally {
      setCorrectionSubmitting(false);
    }
  };

  const pendingCorrection = (correctionsQuery.data ?? []).find(
    (c) => c.approved_event === null && c.superseded === null,
  );

  return (
    <div className="pb-6">
      <PageHeader
        title={t.employeeHome.title}
        subtitle={`${formatDateTR(nowMs)} · ${formatTimeTR(nowMs)} (${session?.zone ?? 'Asia/Amman'})`}
      />

      <div className="space-y-4 px-4 pt-4">
        {todayQuery.isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : todayQuery.isError ? (
          <ErrorState
            message="Günlük vardiya bilgisi alınamadı."
            onRetry={() => void todayQuery.refetch()}
          />
        ) : (
          <>
            {/* Profil & Durum Kartı */}
            <StatusCard badgeText={statusBadge.text} tone={statusBadge.tone}>
              <div className="flex items-center gap-3">
                <EmployeeAvatar name={session?.name ?? 'Personel'} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold">{session?.name ?? session?.id}</p>
                  <p className="truncate text-xs text-[var(--text-secondary)]">
                    {currentStore?.name ?? activeStoreId}
                  </p>
                </div>
              </div>

              {stores.length > 1 && (
                <div className="mt-3">
                  <StoreSelector
                    stores={stores}
                    value={activeStoreId}
                    onChange={setSelectedStore}
                  />
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[var(--bg-app)] p-3 text-xs">
                <div>
                  <span className="text-[var(--text-secondary)]">{t.employeeHome.plannedShift}</span>
                  <p className="mt-0.5 font-semibold">
                    {primaryShift
                      ? `${formatTimeTR(primaryShift.starts)} – ${formatTimeTR(primaryShift.ends)}`
                      : '—'}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--text-secondary)]">{t.employeeHome.actualStart}</span>
                  <p className="mt-0.5 font-semibold">
                    {today?.actualStartMs ? formatTimeTR(today.actualStartMs) : '—'}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--text-secondary)]">{t.employeeHome.workedDuration}</span>
                  <p className="mt-0.5 font-semibold">{formatDurationMs(workedMs, lang)}</p>
                </div>
                <div>
                  <span className="text-[var(--text-secondary)]">{t.employeeHome.breakRemaining}</span>
                  <p className="mt-0.5 font-semibold">
                    {formatDurationMs(today?.totalBreakMs ?? 0, lang)} / {formatDurationMs(remainingMs, lang)}
                  </p>
                </div>
              </div>
            </StatusCard>

            {/* Ana İşlem Butonları (yalnız sunucunun allowed listesi) */}
            <StatusCard title={t.employeeHome.shiftActions}>
              {today?.allowed && today.allowed.length > 0 ? (
                <div className="space-y-2.5">
                  {today.allowed.includes('start') && (
                    <ActionButton
                      variant="success"
                      size="lg"
                      fullWidth
                      loading={busy && lastPunchAction === 'start'}
                      disabled={busy}
                      onClick={() => void handleAction('start')}
                    >
                      <Play className="h-5 w-5" />
                      {t.actions.start}
                    </ActionButton>
                  )}

                  {today.allowed.includes('pause') && (
                    <ActionButton
                      variant="warning"
                      size="lg"
                      fullWidth
                      loading={busy && lastPunchAction === 'pause'}
                      disabled={busy}
                      onClick={() => void handleAction('pause')}
                    >
                      <Coffee className="h-5 w-5" />
                      {t.actions.pause}
                    </ActionButton>
                  )}

                  {today.allowed.includes('resume') && (
                    <ActionButton
                      variant="primary"
                      size="lg"
                      fullWidth
                      loading={busy && lastPunchAction === 'resume'}
                      disabled={busy}
                      onClick={() => void handleAction('resume')}
                    >
                      <Play className="h-5 w-5" />
                      {t.actions.resume}
                    </ActionButton>
                  )}

                  {today.allowed.includes('end') && (
                    <ActionButton
                      variant="danger"
                      size="lg"
                      fullWidth
                      loading={busy && lastPunchAction === 'end'}
                      disabled={busy}
                      onClick={() => void handleAction('end')}
                    >
                      <Square className="h-5 w-5" />
                      {t.actions.end}
                    </ActionButton>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-[var(--status-info-bg)] p-3 text-xs font-medium text-[var(--status-info)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t.employeeHome.completedToday}</span>
                </div>
              )}

              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{t.employeeHome.gpsNotice}</span>
              </p>
              <ActionButton
                variant="ghost"
                size="sm"
                fullWidth
                className="mt-2"
                onClick={() => {
                  setGpsError(null);
                  setGpsSheetOpen(true);
                }}
              >
                <MapPin className="h-4 w-4" />
                {t.employeeHome.openGpsScreen}
              </ActionButton>
            </StatusCard>

            {/* Eksik Kayıt / Gerekçeli Düzeltme Kartı */}
            <StatusCard
              title={t.employeeHome.correctionTitle}
              badgeText={pendingCorrection ? 'Onay Bekliyor' : 'Hazır'}
              tone={pendingCorrection ? 'warning' : 'neutral'}
            >
              {pendingCorrection ? (
                <div className="text-xs text-[var(--text-secondary)]">
                  <p className="font-semibold text-[var(--text-primary)]">
                    Talep #{pendingCorrection.id} · Önerilen: {formatDateTimeShort(pendingCorrection.proposed)}
                  </p>
                  <p className="mt-1">Gerekçe: {pendingCorrection.reason}</p>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">
                  {t.employeeHome.correctionDesc}
                </p>
              )}

              <ActionButton
                variant="secondary"
                size="sm"
                fullWidth
                className="mt-3"
                onClick={() => setCorrectionOpen(true)}
              >
                <FileEdit className="h-4 w-4" />
                {t.employeeHome.createCorrection}
              </ActionButton>
            </StatusCard>
          </>
        )}
      </div>

      {/* GPS Doğrulama Alt Sayfası */}
      <BottomSheet
        open={gpsSheetOpen}
        onClose={() => {
          if (!busy) setGpsSheetOpen(false);
        }}
        title={isAr ? 'التحقق من موقع GPS' : 'GPS Konum Doğrulama'}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-[var(--bg-app)] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">{isAr ? 'المتجر:' : 'Mağaza:'}</span>
              <span className="font-semibold">{currentStore?.name ?? activeStoreId}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">{isAr ? 'حالة الموقع:' : 'Konum Durumu:'}</span>
              <span className="font-semibold">
                {currentStore?.verified === 1
                  ? isAr
                    ? 'متجر موثق'
                    : 'Doğrulanmış Mağaza'
                  : isAr
                    ? 'الموقع غير مؤكد (PIN_REQUIRED)'
                    : 'Konum Onaysız (PIN_REQUIRED)'}
              </span>
            </div>
            {lastFix && (
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">{isAr ? 'دقة GPS:' : 'GPS Doğruluğu:'}</span>
                <span className="font-semibold">±{lastFix.accuracy} m</span>
              </div>
            )}
          </div>

          {locating && (
            <div className="flex items-center gap-2.5 rounded-xl bg-[var(--status-info-bg)] p-3 text-xs font-medium text-[var(--status-info)]">
              <Clock className="h-4 w-4 animate-spin shrink-0" />
              <span>{isAr ? 'جاري التحقق من الموقع، يرجى الانتظار...' : 'Konum doğrulanıyor, lütfen bekleyin...'}</span>
            </div>
          )}

          {gpsError && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] p-3 text-xs text-[var(--status-error)]"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{isAr ? 'فشل التحقق' : 'Doğrulama Başarısız'}</p>
                  <p className="mt-1">{gpsError}</p>
                </div>
              </div>
            </div>
          )}

          {isUsingDemoMode() && (
            <div className="rounded-xl border border-[var(--border-subtle)] p-3 text-xs">
              <label htmlFor="gps-sim-select" className="block font-semibold mb-1">
                {isAr ? 'محاكاة سيناريو GPS (تجريبي):' : 'Demo GPS Senaryosu Simüle Et:'}
              </label>
              <select
                id="gps-sim-select"
                defaultValue={demoStore.getGpsSimulation()}
                onChange={(e) => demoStore.setGpsSimulation(e.target.value as GpsSimulationMode)}
                className="min-h-[40px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 text-xs"
              >
                <option value="valid">{isAr ? 'موقع صالح (داخل النطاق)' : 'Geçerli Konum (Sınır İçi)'}</option>
                <option value="outside">{isAr ? 'خارج النطاق (OUTSIDE)' : 'Sınır Dışı (OUTSIDE)'}</option>
                <option value="low_accuracy">{isAr ? 'دقة غير كافية (LOW_ACCURACY)' : 'Yetersiz Doğruluk (LOW_ACCURACY)'}</option>
                <option value="stale_fix">{isAr ? 'موقع قديم (STALE_FIX)' : 'Eski Konum (STALE_FIX)'}</option>
                <option value="invalid_fix">{isAr ? 'موقع غير صالح (INVALID_FIX)' : 'Geçersiz Konum (INVALID_FIX)'}</option>
                <option value="network_error">{isAr ? 'انقطاع الإنترنت (NETWORK_ERROR)' : 'İnternet Kesintisi (NETWORK_ERROR)'}</option>
              </select>
            </div>
          )}

          <div className="flex flex-col gap-2">
            {lastPunchAction && (
              <ActionButton
                variant="primary"
                fullWidth
                loading={busy}
                onClick={() => void handleAction(lastPunchAction, hasPendingRetry())}
              >
                <RefreshCw className="h-4 w-4" />
                {hasPendingRetry()
                  ? isAr
                    ? 'إعادة الإرسال بنفس المفتاح'
                    : 'Aynı Anahtarla Tekrar Gönder'
                  : t.actions.retry}
              </ActionButton>
            )}
            <ActionButton
              variant="secondary"
              fullWidth
              onClick={() => {
                setGpsSheetOpen(false);
                setCorrectionOpen(true);
              }}
            >
              <FileEdit className="h-4 w-4" />
              {t.employeeHome.createCorrection}
            </ActionButton>
          </div>
        </div>
      </BottomSheet>

      {/* Gerekçeli Düzeltme Formu */}
      <BottomSheet
        open={correctionOpen}
        onClose={() => setCorrectionOpen(false)}
        title={t.actions.requestCorrection}
      >
        <form onSubmit={handleCorrectionSubmit} className="space-y-4">
          <div>
            <label htmlFor="corr-time" className="mb-1 block text-xs font-semibold">
              {isAr ? 'الوقت المقترح (24 ساعة)' : 'Önerilen Çıkış / İşlem Saati (24 Saat)'}
            </label>
            <input
              id="corr-time"
              type="time"
              value={correctionTime}
              onChange={(e) => setCorrectionTime(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="corr-reason" className="mb-1 block text-xs font-semibold">
              {isAr ? 'السبب (إلزامي)' : 'Gerekçe (Zorunlu)'}
            </label>
            <textarea
              id="corr-reason"
              rows={3}
              value={correctionReason}
              onChange={(e) => setCorrectionReason(e.target.value)}
              placeholder={isAr ? 'مثال: نسيت تسجيل الخروج عند إغلاق المتجر.' : 'Örn: Kapanış sırasında çıkış yapmayı unuttum.'}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-sm"
            />
          </div>
          <ActionButton type="submit" fullWidth loading={correctionSubmitting}>
            {isAr ? 'إرسال الطلب' : 'Talebi Gönder'}
          </ActionButton>
        </form>
      </BottomSheet>
    </div>
  );
}

function formatDateTimeShort(ms: number): string {
  return `${formatDateTR(ms)} ${formatTimeTR(ms)}`;
}
