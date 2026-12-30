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
import { useLanguage } from '@/app/LanguageContext';
import { serulaService, isUsingDemoMode } from '@/services/serulaService';
import { demoStore } from '@/services/demoStore';
import { formatDateTR, formatDurationMs, formatTimeTR } from '@/lib/utils';

export function EmployeeActionsPage() {
  const { session } = useAuth();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();
  const isAr = lang === 'ar';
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
      showToast(isAr ? 'يرجى كتابة سبب الإجازة.' : 'Lütfen izin açıklaması girin.', 'warning');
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
            ? isAr ? 'إجازة سنوية' : 'Yıllık İzin'
            : leaveType === 'sick'
              ? isAr ? 'إجازة مرضية' : 'Hastalık İzni'
              : leaveType === 'half_day'
                ? isAr ? 'إجازة نصف يوم' : 'Yarım Gün İzin'
                : isAr ? 'إجازة بدون راتب' : 'Ücretsiz İzin',
        startDate: leaveStart.split('-').reverse().join('/'),
        endDate: leaveEnd.split('-').reverse().join('/'),
        halfDay: leaveHalfDay || leaveType === 'half_day',
        reason: leaveReason.trim(),
        status: 'pending',
        attachmentName: leaveAttachment || undefined,
      });
      showToast(isAr ? 'تم إنشاء طلب الإجازة.' : 'İzin talebi oluşturuldu.', 'success');
      setLeaveOpen(false);
      setLeaveReason('');
      void queryClient.invalidateQueries({ queryKey: ['leaves'] });
    }
  };

  return (
    <div className="pb-6">
      <PageHeader
        title={t.nav.employee.actions}
        subtitle={isAr ? 'سجل العمل والإجازات والراتب المعتمد' : 'Çalışma geçmişi, izinler ve onaylı maaş'}
      />

      <div className="space-y-4 px-4 pt-4">
        <FilterPanel
          ariaLabel={isAr ? 'تبويبات العمليات' : 'İşlem sekmeleri'}
          value={tab}
          onChange={(v) => setTab(v as 'history' | 'leaves' | 'payroll')}
          options={[
            { value: 'history', label: isAr ? 'سجل العمل' : 'Çalışma Geçmişi' },
            { value: 'leaves', label: isAr ? 'إجازاتي' : 'İzinlerim' },
            { value: 'payroll', label: isAr ? 'راتبي' : 'Maaşım' },
          ]}
        />

        {tab === 'history' && (
          <div className="space-y-4">
            <DatePicker
              id="history-date-filter"
              label={isAr ? 'تصفية حسب التاريخ' : 'Tarih Filtresi'}
              value={dateFilter}
              onChange={setDateFilter}
            />

            {timesheetQuery.isLoading ? (
              <LoadingSkeleton rows={3} />
            ) : (
              <>
                <StatusCard
                  title={isAr ? 'ملخص الدوام الشهري' : 'Aylık Puantaj Özeti'}
                  badgeText={
                    timesheetQuery.data?.locked
                      ? isAr ? 'الفترة مغلقة' : 'Dönem Kilitli'
                      : isAr ? 'فترة مفتوحة' : 'Açık Dönem'
                  }
                  badgeIcon={timesheetQuery.data?.locked ? <Lock className="h-3 w-3" /> : undefined}
                  tone={timesheetQuery.data?.locked ? 'warning' : 'info'}
                >
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {Object.entries(timesheetQuery.data?.work ?? {}).map(([day, ms]) => (
                      <div key={day} className="rounded-xl bg-[var(--bg-app)] p-2.5">
                        <span className="text-[var(--text-secondary)]">
                          {day.split('-').reverse().join('/')}
                        </span>
                        <p className="mt-0.5 font-semibold">{formatDurationMs(ms, lang)}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {isAr ? 'استراحة:' : 'Mola:'}{' '}
                          {formatDurationMs(timesheetQuery.data?.breaks?.[day] ?? 0, lang)}
                        </p>
                      </div>
                    ))}
                  </div>
                </StatusCard>

                <StatusCard title={isAr ? 'سجل التصحيحات' : 'Düzeltme Geçmişi'}>
                  {(correctionsQuery.data ?? []).length === 0 ? (
                    <EmptyState title={isAr ? 'لا توجد سجلات تصحيح' : 'Düzeltme kaydı yok'} />
                  ) : (
                    <div className="space-y-2.5">
                      {(correctionsQuery.data ?? []).map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span>
                              {isAr ? 'المقترح:' : 'Önerilen:'} {formatDateTR(c.proposed)}{' '}
                              {formatTimeTR(c.proposed)}
                            </span>
                            <span
                              className={
                                c.approved_event
                                  ? 'text-[var(--status-success)]'
                                  : 'text-[var(--status-warning)]'
                              }
                            >
                              {c.approved_event
                                ? isAr ? 'معتمد' : 'Onaylandı'
                                : isAr ? 'قيد الانتظار' : 'Bekliyor'}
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
            <StatusCard title={isAr ? 'رصيد الإجازات' : 'İzin Bakiyesi'}>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-[var(--bg-app)] p-3">
                  <p className="text-xl font-bold text-[var(--accent-primary)]">
                    {isAr ? '11 يوم' : '11 gün'}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isAr ? 'الإجازة السنوية المتبقية' : 'Kalan Yıllık İzin'}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--bg-app)] p-3">
                  <p className="text-xl font-bold">{isAr ? '3 أيام' : '3 gün'}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isAr ? 'الإجازات المستخدمة' : 'Kullanılan İzin'}
                  </p>
                </div>
              </div>
              <ActionButton fullWidth className="mt-3" onClick={() => setLeaveOpen(true)}>
                <Plus className="h-4 w-4" />
                {isAr ? 'طلب إجازة جديد' : 'Yeni İzin Talebi'}
              </ActionButton>
            </StatusCard>

            <StatusCard title={isAr ? 'طلبات إجازتي' : 'İzin Taleplerim'}>
              {leaves.length === 0 ? (
                <EmptyState title={isAr ? 'لا توجد طلبات إجازة' : 'İzin talebi bulunmuyor'} />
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
                            ? isAr ? 'معتمد' : 'Onaylandı'
                            : lv.status === 'rejected'
                              ? isAr ? 'مرفوض' : 'Reddedildi'
                              : lv.status === 'cancelled'
                                ? isAr ? 'ملغى' : 'İptal Edildi'
                                : isAr ? 'قيد الانتظار' : 'Bekliyor'}
                        </span>
                      </div>
                      <p className="mt-1 text-[var(--text-secondary)]">
                        {lv.startDate} – {lv.endDate}{' '}
                        {lv.halfDay ? (isAr ? '(نصف يوم)' : '(Yarım Gün)') : ''}
                      </p>
                      <p className="mt-1">{lv.reason}</p>
                      {lv.status === 'pending' && (
                        <ActionButton
                          variant="ghost"
                          size="sm"
                          className="mt-2"
                          onClick={() => {
                            demoStore.updateLeaveStatus(lv.id, 'cancelled');
                            showToast(
                              isAr ? 'تم إلغاء طلب الإجازة.' : 'İzin talebi iptal edildi.',
                              'info',
                            );
                            void queryClient.invalidateQueries({ queryKey: ['leaves'] });
                          }}
                        >
                          {isAr ? 'إلغاء الطلب' : 'Talebi İptal Et'}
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
                title={isAr ? 'لا يوجد كشف راتب معتمد بعد' : 'Onaylı maaş dökümü henüz yok'}
                description={
                  isAr
                    ? 'تُعرض حسابات الرواتب فقط بعد موافقة الخادم والمحاسبة.'
                    : 'Maaş hesaplamaları yalnızca sunucu ve muhasebe onayı sonrası görüntülenir.'
                }
              />
            ) : (
              <StatusCard
                title={
                  isAr
                    ? `ملخص راتب ديسمبر 2026 (${payrollRecord.currency})`
                    : `Aralık 2026 Maaş Özeti (${payrollRecord.currency})`
                }
                badgeText={
                  payrollRecord.locked
                    ? isAr ? 'مغلق ومعتمد' : 'Kilitli & Onaylı'
                    : isAr ? 'معتمد' : 'Onaylı'
                }
                tone="success"
              >
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">
                      {isAr ? 'الراتب المعتمد' : 'Onaylanmış Maaş'}
                    </span>
                    <span className="font-semibold">
                      {payrollRecord.approvedNet.toFixed(2)} {payrollRecord.currency}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">
                      {isAr ? 'العمل الإضافي' : 'Fazla Mesai'}
                    </span>
                    <span className="font-semibold">
                      +{payrollRecord.overtimeAmount.toFixed(2)} {payrollRecord.currency}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">
                      {isAr ? 'البدلات الإضافية' : 'Ek Ödemeler'}
                    </span>
                    <span className="font-semibold">
                      +{payrollRecord.allowances.toFixed(2)} {payrollRecord.currency}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">
                      {isAr ? 'السلف والخصومات' : 'Avanslar & Kesintiler'}
                    </span>
                    <span className="font-semibold text-[var(--status-error)]">
                      -{(payrollRecord.advances + payrollRecord.deductions).toFixed(2)}{' '}
                      {payrollRecord.currency}
                    </span>
                  </div>
                  <div className="border-t border-[var(--border-subtle)] pt-2 flex justify-between font-bold text-sm">
                    <span>{isAr ? 'المدفوع / الرصيد المتبقي' : 'Ödenen / Kalan Bakiye'}</span>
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
                  onClick={() =>
                    showToast(
                      isAr ? 'معاينة كشف الراتب PDF جاهزة.' : 'Dijital maaş dökümü PDF önizlemesi hazır (Demo).',
                      'info',
                    )
                  }
                >
                  <FileText className="h-4 w-4" />
                  {isAr ? 'عرض كشف الراتب الرقمي (PDF)' : 'Dijital Maaş Dökümünü (PDF) Görüntüle'}
                </ActionButton>
              </StatusCard>
            )}
          </div>
        )}
      </div>

      <BottomSheet
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title={isAr ? 'طلب إجازة جديد' : 'Yeni İzin Talebi'}
      >
        <form onSubmit={handleLeaveSubmit} className="space-y-3">
          <div>
            <label htmlFor="lv-type" className="mb-1 block text-xs font-semibold">
              {isAr ? 'نوع الإجازة' : 'İzin Türü'}
            </label>
            <select
              id="lv-type"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as typeof leaveType)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            >
              <option value="annual">{isAr ? 'إجازة سنوية' : 'Yıllık İzin'}</option>
              <option value="sick">{isAr ? 'إجازة مرضية' : 'Hastalık İzni'}</option>
              <option value="half_day">{isAr ? 'إجازة نصف يوم' : 'Yarım Gün İzin'}</option>
              <option value="unpaid">{isAr ? 'إجازة بدون راتب' : 'Ücretsiz İzin'}</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <DatePicker id="lv-start" label={isAr ? 'البداية' : 'Başlangıç'} value={leaveStart} onChange={setLeaveStart} />
            <DatePicker id="lv-end" label={isAr ? 'النهاية' : 'Bitiş'} value={leaveEnd} onChange={setLeaveEnd} />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium min-h-[36px]">
            <input
              type="checkbox"
              checked={leaveHalfDay}
              onChange={(e) => setLeaveHalfDay(e.target.checked)}
              className="h-4 w-4"
            />
            {isAr ? 'تسجيل كإجازة نصف يوم' : 'Yarım gün izin olarak işle'}
          </label>
          <div>
            <label htmlFor="lv-reason" className="mb-1 block text-xs font-semibold">
              {isAr ? 'التوضيح' : 'Açıklama'}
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
              {isAr ? 'إرفاق مستند (اختياري)' : 'Belge Eki (Opsiyonel)'}
            </label>
            <input
              id="lv-file"
              type="file"
              onChange={(e) => setLeaveAttachment(e.target.files?.[0]?.name ?? '')}
              className="block w-full text-xs text-[var(--text-secondary)]"
            />
          </div>
          <ActionButton type="submit" fullWidth>
            {isAr ? 'إرسال طلب الإجازة' : 'İzin Talebi Gönder'}
          </ActionButton>
        </form>
      </BottomSheet>
    </div>
  );
}
