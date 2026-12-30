import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Lock, CheckCircle2, Clock } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { FilterPanel, DatePicker } from '@/components/forms/FormControls';
import { ActionButton } from '@/components/ui/ActionButton';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { EmptyState, LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/app/AuthContext';
import { serulaService, isUsingDemoMode } from '@/services/serulaService';
import { demoStore } from '@/services/demoStore';
import { formatDateTR, formatDurationMs, formatTimeTR } from '@/lib/utils';

export function EmployeeActionsPage() {
  const { session } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<'history' | 'leaves' | 'payroll'>('history');
  const [dateFilter, setDateFilter] = useState('');
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<'annual' | 'sick' | 'unpaid' | 'half_day'>('annual');
  const [leaveStart, setLeaveStart] = useState('2027-01-05');
  const [leaveEnd, setLeaveEnd] = useState('2027-01-05');
  const [leaveHalfDay, setLeaveHalfDay] = useState(false);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveAttachment, setLeaveAttachment] = useState('');

  const timesheetQuery = useQuery({
    queryKey: ['timesheet', session?.id],
    queryFn: () =>
      serulaService.getTimesheet(session?.authorizedStores?.[0] ?? 'DAH-MEC', session?.id ?? ''),
    enabled: !!session,
  });

  const correctionsQuery = useQuery({
    queryKey: ['corrections', session?.id],
    queryFn: () => serulaService.getCorrections(session?.authorizedStores?.[0] ?? 'DAH-MEC'),
    enabled: !!session,
  });

  const leaves = isUsingDemoMode() ? demoStore.getLeaves() : [];
  const payrollList = isUsingDemoMode() && session?.payroll ? demoStore.getPayroll() : [];
  const payrollRecord = payrollList[0];

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) {
      showToast('Lütfen izin açıklaması girin.', 'warning');
      return;
    }
    if (isUsingDemoMode() && session) {
      demoStore.addLeave({
        id: `lv_${Date.now()}`,
        personId: session.id,
        personName: session.name ?? session.id,
        storeId: session.authorizedStores?.[0] ?? 'DAH-MEC',
        type: leaveType,
        typeLabel:
          leaveType === 'annual'
            ? 'Yıllık İzin'
            : leaveType === 'sick'
              ? 'Hastalık İzni'
              : leaveType === 'half_day'
                ? 'Yarım Gün İzin'
                : 'Ücretsiz İzin',
        startDate: leaveStart.split('-').reverse().join('/'),
        endDate: leaveEnd.split('-').reverse().join('/'),
        halfDay: leaveHalfDay || leaveType === 'half_day',
        reason: leaveReason.trim(),
        status: 'pending',
        attachmentName: leaveAttachment || undefined,
      });
      showToast('İzin talebi oluşturuldu.', 'success');
      setLeaveOpen(false);
      setLeaveReason('');
      void queryClient.invalidateQueries({ queryKey: ['leaves'] });
    }
  };

  return (
    <div className="pb-6">
      <PageHeader title="İşlemler" subtitle="Çalışma geçmişi, izinler ve onaylı maaş" />

      <div className="space-y-4 px-4 pt-4">
        <FilterPanel
          ariaLabel="İşlem sekmeleri"
          value={tab}
          onChange={(v) => setTab(v as 'history' | 'leaves' | 'payroll')}
          options={[
            { value: 'history', label: 'Çalışma Geçmişi' },
            { value: 'leaves', label: 'İzinlerim' },
            { value: 'payroll', label: 'Maaşım' },
          ]}
        />

        {tab === 'history' && (
          <div className="space-y-4">
            <DatePicker
              id="history-date-filter"
              label="Tarih Filtresi"
              value={dateFilter}
              onChange={setDateFilter}
            />

            {timesheetQuery.isLoading ? (
              <LoadingSkeleton rows={3} />
            ) : (
              <>
                <StatusCard
                  title="Aylık Puantaj Özeti"
                  badgeText={timesheetQuery.data?.locked ? 'Dönem Kilitli' : 'Açık Dönem'}
                  badgeIcon={timesheetQuery.data?.locked ? <Lock className="h-3 w-3" /> : undefined}
                  tone={timesheetQuery.data?.locked ? 'warning' : 'info'}
                >
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {Object.entries(timesheetQuery.data?.work ?? {}).map(([day, ms]) => (
                      <div key={day} className="rounded-xl bg-[var(--bg-app)] p-2.5">
                        <span className="text-[var(--text-secondary)]">
                          {day.split('-').reverse().join('/')}
                        </span>
                        <p className="mt-0.5 font-semibold">{formatDurationMs(ms)}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          Mola: {formatDurationMs(timesheetQuery.data?.breaks?.[day] ?? 0)}
                        </p>
                      </div>
                    ))}
                  </div>
                </StatusCard>

                <StatusCard title="Düzeltme Geçmişi">
                  {(correctionsQuery.data ?? []).length === 0 ? (
                    <EmptyState title="Düzeltme kaydı yok" />
                  ) : (
                    <div className="space-y-2.5">
                      {(correctionsQuery.data ?? []).map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span>Önerilen: {formatDateTR(c.proposed)} {formatTimeTR(c.proposed)}</span>
                            <span
                              className={
                                c.approved_event
                                  ? 'text-[var(--status-success)]'
                                  : 'text-[var(--status-warning)]'
                              }
                            >
                              {c.approved_event ? 'Onaylandı' : 'Bekliyor'}
                            </span>
                          </div>
                          <p className="mt-1 text-[var(--text-secondary)]">{c.reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </StatusCard>
              </>
            )}
          </div>
        )}

        {tab === 'leaves' && (
          <div className="space-y-4">
            <StatusCard title="İzin Bakiyesi">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-[var(--bg-app)] p-3">
                  <p className="text-xl font-bold text-[var(--accent-primary)]">11 gün</p>
                  <p className="text-xs text-[var(--text-secondary)]">Kalan Yıllık İzin</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-app)] p-3">
                  <p className="text-xl font-bold">3 gün</p>
                  <p className="text-xs text-[var(--text-secondary)]">Kullanılan İzin</p>
                </div>
              </div>
              <ActionButton
                fullWidth
                className="mt-3"
                onClick={() => setLeaveOpen(true)}
              >
                <Plus className="h-4 w-4" />
                Yeni İzin Talebi
              </ActionButton>
            </StatusCard>

            <StatusCard title="İzin Taleplerim">
              {leaves.length === 0 ? (
                <EmptyState title="İzin talebi bulunmuyor" />
              ) : (
                <div className="space-y-2.5">
                  {leaves.map((lv) => (
                    <div
                      key={lv.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span>{lv.typeLabel}</span>
                        <span className="inline-flex items-center gap-1">
                          {lv.status === 'approved' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 text-[var(--status-warning)]" />
                          )}
                          {lv.status === 'approved'
                            ? 'Onaylandı'
                            : lv.status === 'rejected'
                              ? 'Reddedildi'
                              : lv.status === 'cancelled'
                                ? 'İptal Edildi'
                                : 'Bekliyor'}
                        </span>
                      </div>
                      <p className="mt-1 text-[var(--text-secondary)]">
                        {lv.startDate} – {lv.endDate} {lv.halfDay ? '(Yarım Gün)' : ''}
                      </p>
                      <p className="mt-1">{lv.reason}</p>
                      {lv.status === 'pending' && (
                        <ActionButton
                          variant="ghost"
                          size="sm"
                          className="mt-2"
                          onClick={() => {
                            demoStore.updateLeaveStatus(lv.id, 'cancelled');
                            showToast('İzin talebi iptal edildi.', 'info');
                            void queryClient.invalidateQueries({ queryKey: ['leaves'] });
                          }}
                        >
                          Talebi İptal Et
                        </ActionButton>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </StatusCard>
          </div>
        )}

        {tab === 'payroll' && (
          <div className="space-y-4">
            {!payrollRecord ? (
              <EmptyState
                title="Onaylı maaş dökümü henüz yok"
                description="Maaş hesaplamaları yalnızca sunucu ve muhasebe onayı sonrası görüntülenir."
              />
            ) : (
              <>
                <StatusCard
                  title={`Aralık 2026 Maaş Özeti (${payrollRecord.currency})`}
                  badgeText={payrollRecord.locked ? 'Kilitli & Onaylı' : 'Onaylı'}
                  tone="success"
                >
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Onaylanmış Maaş</span>
                      <span className="font-semibold">
                        {payrollRecord.approvedNet.toFixed(2)} {payrollRecord.currency}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Fazla Mesai</span>
                      <span className="font-semibold">
                        +{payrollRecord.overtimeAmount.toFixed(2)} {payrollRecord.currency}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Ek Ödemeler</span>
                      <span className="font-semibold">
                        +{payrollRecord.allowances.toFixed(2)} {payrollRecord.currency}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Avanslar & Kesintiler</span>
                      <span className="font-semibold text-[var(--status-error)]">
                        -{(payrollRecord.advances + payrollRecord.deductions).toFixed(2)}{' '}
                        {payrollRecord.currency}
                      </span>
                    </div>
                    <div className="border-t border-[var(--border-subtle)] pt-2 flex justify-between font-bold text-sm">
                      <span>Ödenen / Kalan Bakiye</span>
                      <span>
                        {payrollRecord.paidAmount.toFixed(2)} /{' '}
                        {payrollRecord.remainingBalance.toFixed(2)} {payrollRecord.currency}
                      </span>
                    </div>
                  </div>
                  <ActionButton
                    variant="secondary"
                    size="sm"
                    fullWidth
                    className="mt-4"
                    onClick={() => showToast('Dijital maaş dökümü PDF önizlemesi hazır (Demo).', 'info')}
                  >
                    <FileText className="h-4 w-4" />
                    Dijital Maaş Dökümünü (PDF) Görüntüle
                  </ActionButton>
                </StatusCard>
              </>
            )}
          </div>
        )}
      </div>

      <BottomSheet open={leaveOpen} onClose={() => setLeaveOpen(false)} title="Yeni İzin Talebi">
        <form onSubmit={handleLeaveSubmit} className="space-y-3">
          <div>
            <label htmlFor="lv-type" className="mb-1 block text-xs font-semibold">
              İzin Türü
            </label>
            <select
              id="lv-type"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as typeof leaveType)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            >
              <option value="annual">Yıllık İzin</option>
              <option value="sick">Hastalık İzni</option>
              <option value="half_day">Yarım Gün İzin</option>
              <option value="unpaid">Ücretsiz İzin</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <DatePicker id="lv-start" label="Başlangıç" value={leaveStart} onChange={setLeaveStart} />
            <DatePicker id="lv-end" label="Bitiş" value={leaveEnd} onChange={setLeaveEnd} />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium min-h-[36px]">
            <input
              type="checkbox"
              checked={leaveHalfDay}
              onChange={(e) => setLeaveHalfDay(e.target.checked)}
              className="h-4 w-4"
            />
            Yarım gün izin olarak işle
          </label>
          <div>
            <label htmlFor="lv-reason" className="mb-1 block text-xs font-semibold">
              Açıklama
            </label>
            <textarea
              id="lv-reason"
              rows={2}
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="lv-file" className="mb-1 block text-xs font-semibold">
              Belge Eki (Opsiyonel)
            </label>
            <input
              id="lv-file"
              type="file"
              onChange={(e) => setLeaveAttachment(e.target.files?.[0]?.name ?? '')}
              className="block w-full text-xs text-[var(--text-secondary)]"
            />
          </div>
          <ActionButton type="submit" fullWidth>
            İzin Talebi Gönder
          </ActionButton>
        </form>
      </BottomSheet>
    </div>
  );
}
