import { useState } from 'react';
import { Download } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { FilterPanel, DatePicker } from '@/components/forms/FormControls';
import { ActionButton } from '@/components/ui/ActionButton';
import { useToast } from '@/components/ui/ToastNotification';

const STORE_METRICS = [
  { id: 'DAH-IRB', name: 'Irbid', hours: 712, lateCount: 2, compliance: 96 },
  { id: 'DAH-MEC', name: 'Mecca Mall', hours: 840, lateCount: 3, compliance: 94 },
  { id: 'DAH-ABD', name: 'Abdali Mall', hours: 695, lateCount: 1, compliance: 98 },
];

export function OwnerReportsPage() {
  const { showToast } = useToast();
  const [reportType, setReportType] = useState('attendance');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-30');

  return (
    <div className="pb-6">
      <PageHeader title="Raporlama Merkezi" subtitle="Mağaza karşılaştırması ve çıktılar" />

      <div className="space-y-4 px-4 pt-4">
        <FilterPanel
          ariaLabel="Rapor türü"
          value={reportType}
          onChange={setReportType}
          options={[
            { value: 'attendance', label: 'Çalışma & Uyum' },
            { value: 'late', label: 'Geç Kalma' },
            { value: 'overtime', label: 'Fazla Mesai' },
            { value: 'cost', label: 'Maliyet (Onaylı)' },
          ]}
        />

        <div className="grid grid-cols-2 gap-2">
          <DatePicker id="rep-start" label="Başlangıç" value={startDate} onChange={setStartDate} />
          <DatePicker id="rep-end" label="Bitiş" value={endDate} onChange={setEndDate} />
        </div>

        <StatusCard title="Mağaza Karşılaştırması (Aralık 2026)">
          <div className="space-y-3 text-xs">
            {STORE_METRICS.map((m) => (
              <div key={m.id} className="space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{m.name}</span>
                  <span>{m.hours} sa · %{m.compliance} uyum</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)]"
                    style={{ width: `${m.compliance}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </StatusCard>

        <div className="grid grid-cols-2 gap-2">
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => showToast('Excel (CSV) raporu hazırlandı (Demo).', 'success')}
          >
            <Download className="h-4 w-4" />
            Excel İndir
          </ActionButton>
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => showToast('PDF raporu hazırlandı (Demo).', 'success')}
          >
            <Download className="h-4 w-4" />
            PDF İndir
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
