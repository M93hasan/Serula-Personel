import { useState } from 'react';
import { Download } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { FilterPanel, DatePicker } from '@/components/forms/FormControls';
import { ActionButton } from '@/components/ui/ActionButton';
import { useToast } from '@/components/ui/ToastNotification';
import { useLanguage } from '@/app/LanguageContext';

const STORE_METRICS = [
  { id: 'DAH-IRB', name: 'Irbid', hours: 712, lateCount: 2, compliance: 96 },
  { id: 'DAH-MEC', name: 'Mecca Mall', hours: 840, lateCount: 3, compliance: 94 },
  { id: 'DAH-ABD', name: 'Abdali Mall', hours: 695, lateCount: 1, compliance: 98 },
];

export function OwnerReportsPage() {
  const { showToast } = useToast();
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const [reportType, setReportType] = useState('attendance');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-30');

  return (
    <div className="pb-6">
      <PageHeader
        title={isAr ? 'مركز التقارير' : 'Raporlama Merkezi'}
        subtitle={isAr ? 'مقارنة المتاجر والتصدير' : 'Mağaza karşılaştırması ve çıktılar'}
      />

      <div className="space-y-4 px-4 pt-4">
        <FilterPanel
          ariaLabel={isAr ? 'نوع التقرير' : 'Rapor türü'}
          value={reportType}
          onChange={setReportType}
          options={[
            { value: 'attendance', label: isAr ? 'العمل والالتزام' : 'Çalışma & Uyum' },
            { value: 'late', label: isAr ? 'التأخير' : 'Geç Kalma' },
            { value: 'overtime', label: isAr ? 'العمل الإضافي' : 'Fazla Mesai' },
            { value: 'cost', label: isAr ? 'التكلفة (معتمد)' : 'Maliyet (Onaylı)' },
          ]}
        />

        <div className="grid grid-cols-2 gap-2">
          <DatePicker id="rep-start" label={isAr ? 'البداية' : 'Başlangıç'} value={startDate} onChange={setStartDate} />
          <DatePicker id="rep-end" label={isAr ? 'النهاية' : 'Bitiş'} value={endDate} onChange={setEndDate} />
        </div>

        <StatusCard title={isAr ? 'مقارنة المتاجر (ديسمبر 2026)' : 'Mağaza Karşılaştırması (Aralık 2026)'}>
          <div className="space-y-3 text-xs">
            {STORE_METRICS.map((m) => (
              <div key={m.id} className="space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{m.name}</span>
                  <span>
                    {m.hours} {isAr ? 'س' : 'sa'} · %{m.compliance} {isAr ? 'التزام' : 'uyum'}
                  </span>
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
            onClick={() =>
              showToast(
                isAr ? 'تم تجهيز تقرير Excel (CSV).' : 'Excel (CSV) raporu hazırlandı (Demo).',
                'success',
              )
            }
          >
            <Download className="h-4 w-4" />
            {isAr ? 'تنزيل Excel' : 'Excel İndir'}
          </ActionButton>
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() =>
              showToast(
                isAr ? 'تم تجهيز تقرير PDF.' : 'PDF raporu hazırlandı (Demo).',
                'success',
              )
            }
          >
            <Download className="h-4 w-4" />
            {isAr ? 'تنزيل PDF' : 'PDF İndir'}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
