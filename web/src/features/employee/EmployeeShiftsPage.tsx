import { useState } from 'react';
import { CalendarDays, ArrowLeftRight, Moon } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { FilterPanel } from '@/components/forms/FormControls';
import { ActionButton } from '@/components/ui/ActionButton';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useToast } from '@/components/ui/ToastNotification';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';
import { formatDateTR, formatTimeTR } from '@/lib/utils';

export function EmployeeShiftsPage() {
  const { showToast } = useToast();
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [swapOpen, setSwapOpen] = useState(false);
  const [swapNote, setSwapNote] = useState('');

  const shifts = isUsingDemoMode() ? demoStore.getShifts() : [];

  return (
    <div className="pb-6">
      <PageHeader
        title="Vardiyalarım"
        subtitle="Pazar başlangıçlı hafta · Asia/Amman"
        rightSlot={
          <ActionButton
            variant="ghost"
            size="sm"
            onClick={() => setViewMode('weekly')}
          >
            Bugüne Dön
          </ActionButton>
        }
      />

      <div className="space-y-4 px-4 pt-4">
        <FilterPanel
          ariaLabel="Vardiya görünümü"
          value={viewMode}
          onChange={(v) => setViewMode(v as 'daily' | 'weekly' | 'monthly')}
          options={[
            { value: 'daily', label: 'Günlük' },
            { value: 'weekly', label: 'Haftalık' },
            { value: 'monthly', label: 'Aylık' },
          ]}
        />

        <div className="space-y-3">
          {(viewMode === 'daily' ? shifts.slice(0, 1) : shifts).map((shift) => (
            <StatusCard
              key={shift.id ?? shift.starts}
              title={formatDateTR(shift.starts)}
              badgeText={shift.holidayName ? 'Resmî Tatil / Özel' : 'Yayınlandı'}
              tone={shift.holidayName ? 'warning' : 'info'}
            >
              <div className="flex items-start justify-between gap-2 text-xs">
                <div className="space-y-1">
                  <p className="font-semibold text-sm">
                    {formatTimeTR(shift.starts)} – {formatTimeTR(shift.ends)}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    {shift.storeName ?? shift.store} · Mola: {shift.breakMinutes ?? 45} dk
                  </p>
                  {shift.isCrossMidnight && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-info-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-info)]">
                      <Moon className="h-3 w-3" /> Gece yarısını aşan vardiya
                    </span>
                  )}
                  {shift.holidayName && (
                    <p className="text-[11px] font-medium text-[var(--status-warning)]">
                      {shift.holidayName}
                    </p>
                  )}
                </div>
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setSwapOpen(true)}
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Takas
                </ActionButton>
              </div>
            </StatusCard>
          ))}
        </div>

        <StatusCard title="Ürdün Resmî Tatil & Haftalık İzin Notu">
          <div className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
            <CalendarDays className="h-4 w-4 shrink-0 text-[var(--accent-primary)] mt-0.5" />
            <p>
              Takvim haftası Pazar günü başlar. Cuma/Cumartesi hafta sonu işareti mağazanın kapalı
              olduğu anlamına gelmez; bireysel haftalık izniniz vardiya planında ayrıca belirtilir.
            </p>
          </div>
        </StatusCard>
      </div>

      <BottomSheet open={swapOpen} onClose={() => setSwapOpen(false)} title="Vardiya Takas Talebi">
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Takas talebi karşı çalışanın kabulü ve mağaza müdürünün onayı ile geçerli olur (P1).
          </p>
          <textarea
            rows={3}
            value={swapNote}
            onChange={(e) => setSwapNote(e.target.value)}
            placeholder="Takas nedeni veya tercih ettiğiniz çalışma arkadaşı..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-sm"
          />
          <ActionButton
            fullWidth
            onClick={() => {
              showToast('Vardiya takas talebi taslağı kaydedildi.', 'info');
              setSwapOpen(false);
              setSwapNote('');
            }}
          >
            Takas Talebi Gönder
          </ActionButton>
        </div>
      </BottomSheet>
    </div>
  );
}
