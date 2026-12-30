import { useState } from 'react';
import { Plus, Copy, Send, Sparkles, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { TimePicker } from '@/components/forms/FormControls';
import { useToast } from '@/components/ui/ToastNotification';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';
import { formatDateTR, formatTimeTR } from '@/lib/utils';

export function ManagerShiftsPage() {
  const { showToast } = useToast();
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
    showToast('Vardiya taslağa eklendi.', 'success');
  };

  return (
    <div className="pb-6">
      <PageHeader title="Haftalık Vardiya Planlayıcı" subtitle="Pazar–Cumartesi · DAH-MEC" />

      <div className="space-y-4 px-4 pt-4">
        <div className="grid grid-cols-2 gap-2">
          <ActionButton size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Vardiya Ekle
          </ActionButton>
          <ActionButton variant="secondary" size="sm" onClick={() => setAutoOpen(true)}>
            <Sparkles className="h-4 w-4" />
            Otomatik Öneri
          </ActionButton>
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => showToast('Önceki hafta taslağa kopyalandı (Demo).', 'info')}
          >
            <Copy className="h-4 w-4" />
            Önceki Haftayı Kopyala
          </ActionButton>
          <ActionButton
            variant="success"
            size="sm"
            onClick={() => showToast('Haftalık vardiya planı yayınlandı.', 'success')}
          >
            <Send className="h-4 w-4" />
            Planı Yayınla
          </ActionButton>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[var(--status-warning)]/30 bg-[var(--status-warning-bg)] p-3 text-xs text-[var(--status-warning)]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>Perşembe günü Irbid geçici görevlendirmesi nedeniyle kadro 3 kişiye düşüyor.</span>
        </div>

        <div className="space-y-2.5">
          {shifts.map((s) => (
            <StatusCard
              key={s.id ?? s.starts}
              title={formatDateTR(s.starts)}
              badgeText={s.status === 'draft' ? 'Taslak' : 'Yayında'}
              tone={s.status === 'draft' ? 'warning' : 'success'}
            >
              <div className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-sm">
                    {formatTimeTR(s.starts)} – {formatTimeTR(s.ends)}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    {s.storeName ?? s.store} · Mola: {s.breakMinutes ?? 45} dk
                  </p>
                </div>
              </div>
            </StatusCard>
          ))}
        </div>
      </div>

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title="Vardiya Ekle">
        <form onSubmit={handleAddShift} className="space-y-3">
          <label className="block text-xs font-semibold">
            Gün
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <TimePicker id="shf-start" label="Başlangıç" value={startTime} onChange={setStartTime} />
            <TimePicker id="shf-end" label="Bitiş" value={endTime} onChange={setEndTime} />
          </div>
          <label className="block text-xs font-semibold">
            Mola Süresi (dk)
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
            Taslağa Ekle
          </ActionButton>
        </form>
      </BottomSheet>

      <BottomSheet
        open={autoOpen}
        onClose={() => setAutoOpen(false)}
        title="Otomatik Vardiya Önerisi (Sunucu)"
      >
        <div className="space-y-3 text-xs">
          <p className="text-[var(--text-secondary)]">
            Otomatik planlama sunucu tarafından minimum kadro, izinler ve müsaitlik kurallarına göre
            üretilir; müdür onayı olmadan yayınlanmaz.
          </p>
          <div className="rounded-xl bg-[var(--bg-app)] p-3 space-y-1">
            <p className="font-semibold">Önerilen Taslak (DAH-MEC · Min. 4 kişi)</p>
            <p>• Pazar–Çarşamba: Sabah 2, Akşam 2 vardiya</p>
            <p>• Cuma: 12:00–22:00 tam kadro</p>
          </div>
          <ActionButton
            fullWidth
            onClick={() => {
              showToast('Sunucu önerisi taslağa alındı. Yayınlamak için "Planı Yayınla" butonunu kullanın.', 'info');
              setAutoOpen(false);
            }}
          >
            Taslağa Aktar
          </ActionButton>
        </div>
      </BottomSheet>
    </div>
  );
}
