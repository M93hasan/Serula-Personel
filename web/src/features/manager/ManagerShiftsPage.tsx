import { useState } from 'react';
import { Plus, Copy, Send, Sparkles, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { TimePicker } from '@/components/forms/FormControls';
import { useToast } from '@/components/ui/ToastNotification';
import { useLanguage } from '@/app/LanguageContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';
import { formatDateTR, formatTimeTR } from '@/lib/utils';

export function ManagerShiftsPage() {
  const { showToast } = useToast();
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const [addOpen, setAddOpen] = useState(false);
  const [autoOpen, setAutoOpen] = useState(false);
  const [day, setDay] = useState('2027-01-02');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('18:00');
  const [breakMinutes, setBreakMinutes] = useState(45);
  const [, setRefresh] = useState(0);

  const shifts = isUsingDemoMode() ? demoStore.getShifts() : [];

  const handleAddShift = (e: React.FormEvent) => {
    e.preventDefault();
    const [y, m, d] = day.split('-').map(Number);
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    const starts = Date.UTC(y, m - 1, d, sh - 3, sm);
    const ends = Date.UTC(y, m - 1, d, eh - 3, em);
    demoStore.addShift({
      id: `shf_${Date.now()}`,
      store: 'DAH-MEC',
      storeName: 'DAHAB Mecca Mall',
      starts,
      ends: ends <= starts ? ends + 86400000 : ends,
      breakMinutes,
      status: 'draft',
    });
    setRefresh((r) => r + 1);
    setAddOpen(false);
    showToast(isAr ? 'تمت إضافة المناوبة إلى المسودة.' : 'Vardiya taslağa eklendi.', 'success');
  };

  return (
    <div className="pb-6">
      <PageHeader
        title={isAr ? 'مخطط المناوبات الأسبوعي' : 'Haftalık Vardiya Planlayıcı'}
        subtitle={isAr ? 'الأحد–السبت · DAH-MEC' : 'Pazar–Cumartesi · DAH-MEC'}
      />

      <div className="space-y-4 px-4 pt-4">
        <div className="grid grid-cols-2 gap-2">
          <ActionButton size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            {isAr ? 'إضافة مناوبة' : 'Vardiya Ekle'}
          </ActionButton>
          <ActionButton variant="secondary" size="sm" onClick={() => setAutoOpen(true)}>
            <Sparkles className="h-4 w-4" />
            {isAr ? 'اقتراح تلقائي' : 'Otomatik Öneri'}
          </ActionButton>
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() =>
              showToast(
                isAr ? 'تم نسخ الأسبوع السابق إلى المسودة.' : 'Önceki hafta taslağa kopyalandı (Demo).',
                'info',
              )
            }
          >
            <Copy className="h-4 w-4" />
            {isAr ? 'نسخ الأسبوع السابق' : 'Önceki Haftayı Kopyala'}
          </ActionButton>
          <ActionButton
            variant="success"
            size="sm"
            onClick={() =>
              showToast(
                isAr ? 'تم نشر جدول المناوبات الأسبوعي.' : 'Haftalık vardiya planı yayınlandı.',
                'success',
              )
            }
          >
            <Send className="h-4 w-4" />
            {isAr ? 'نشر الخطة' : 'Planı Yayınla'}
          </ActionButton>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[var(--status-warning)]/30 bg-[var(--status-warning-bg)] p-3 text-xs text-[var(--status-warning)]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            {isAr
              ? 'ينخفض الكادر يوم الخميس إلى 3 موظفين بسبب الانتداب المؤقت إلى إربد.'
              : 'Perşembe günü Irbid geçici görevlendirmesi nedeniyle kadro 3 kişiye düşüyor.'}
          </span>
        </div>

        <div className="space-y-2.5">
          {shifts.map((s) => (
            <StatusCard
              key={s.id ?? s.starts}
              title={formatDateTR(s.starts)}
              badgeText={
                s.status === 'draft'
                  ? isAr ? 'مسودة' : 'Taslak'
                  : isAr ? 'منشور' : 'Yayında'
              }
              tone={s.status === 'draft' ? 'warning' : 'success'}
            >
              <div className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-sm">
                    {formatTimeTR(s.starts)} – {formatTimeTR(s.ends)}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    {s.storeName ?? s.store} ·{' '}
                    {isAr
                      ? `الاستراحة: ${s.breakMinutes ?? 45} د`
                      : `Mola: ${s.breakMinutes ?? 45} dk`}
                  </p>
                </div>
              </div>
            </StatusCard>
          ))}
        </div>
      </div>

      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={isAr ? 'إضافة مناوبة' : 'Vardiya Ekle'}
      >
        <form onSubmit={handleAddShift} className="space-y-3">
          <label className="block text-xs font-semibold">
            {isAr ? 'اليوم' : 'Gün'}
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <TimePicker id="shf-start" label={isAr ? 'البداية' : 'Başlangıç'} value={startTime} onChange={setStartTime} />
            <TimePicker id="shf-end" label={isAr ? 'النهاية' : 'Bitiş'} value={endTime} onChange={setEndTime} />
          </div>
          <label className="block text-xs font-semibold">
            {isAr ? 'مدة الاستراحة (دقيقة)' : 'Mola Süresi (dk)'}
            <input
              type="number"
              min={0}
              max={120}
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            />
          </label>
          <ActionButton type="submit" fullWidth>
            {isAr ? 'إضافة للمسودة' : 'Taslağa Ekle'}
          </ActionButton>
        </form>
      </BottomSheet>

      <BottomSheet
        open={autoOpen}
        onClose={() => setAutoOpen(false)}
        title={isAr ? 'اقتراح المناوبات التلقائي (الخادم)' : 'Otomatik Vardiya Önerisi (Sunucu)'}
      >
        <div className="space-y-3 text-xs">
          <p className="text-[var(--text-secondary)]">
            {isAr
              ? 'يتم إنشاء الخطة التلقائية في الخادم حسب الحد الأدنى للكادر والإجازات والتفرغ؛ ولا تُنشر دون موافقة المدير.'
              : 'Otomatik planlama sunucu tarafından minimum kadro, izinler ve müsaitlik kurallarına göre üretilir; müdür onayı olmadan yayınlanmaz.'}
          </p>
          <div className="rounded-xl bg-[var(--bg-app)] p-3 space-y-1">
            <p className="font-semibold">
              {isAr ? 'المسودة المقترحة (DAH-MEC · الحد الأدنى 4)' : 'Önerilen Taslak (DAH-MEC · Min. 4 kişi)'}
            </p>
            <p>• {isAr ? 'الأحد–الأربعاء: صباحاً 2، مساءً 2' : 'Pazar–Çarşamba: Sabah 2, Akşam 2 vardiya'}</p>
            <p>• {isAr ? 'الجمعة: 12:00–22:00 كادر كامل' : 'Cuma: 12:00–22:00 tam kadro'}</p>
          </div>
          <ActionButton
            fullWidth
            onClick={() => {
              showToast(
                isAr ? 'تم نقل اقتراح الخادم إلى المسودة.' : 'Sunucu önerisi taslağa alındı.',
                'info',
              );
              setAutoOpen(false);
            }}
          >
            {isAr ? 'نقل إلى المسودة' : 'Taslağa Aktar'}
          </ActionButton>
        </div>
      </BottomSheet>
    </div>
  );
}
