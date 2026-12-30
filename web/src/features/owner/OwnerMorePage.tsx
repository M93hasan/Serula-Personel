import { useState } from 'react';
import { Lock, Unlock, LogOut, History, Settings, Banknote } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { FilterPanel } from '@/components/forms/FormControls';
import { ActionButton } from '@/components/ui/ActionButton';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';
import { formatDateTR, formatTimeTR } from '@/lib/utils';

export function OwnerMorePage() {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();
  const isAr = lang === 'ar';
  const [section, setSection] = useState<'payroll' | 'audit' | 'settings'>('payroll');
  const [locked, setLocked] = useState(isUsingDemoMode() ? demoStore.isPeriodLocked() : false);

  const payrollList = isUsingDemoMode() ? demoStore.getPayroll() : [];
  const auditLogs = isUsingDemoMode() ? demoStore.getAuditLogs() : [];

  const handleToggleLock = () => {
    if (!isUsingDemoMode()) return;
    const next = demoStore.togglePeriodLock();
    setLocked(next);
    showToast(
      next
        ? isAr ? 'تم إغلاق الفترة.' : 'Dönem kilitlendi.'
        : isAr ? 'تم فتح الفترة.' : 'Dönem kilidi açıldı.',
      next ? 'warning' : 'success',
    );
  };

  return (
    <div className="pb-6">
      <PageHeader
        title={isAr ? 'الإدارة والإعدادات' : 'Yönetim ve Ayarlar'}
        subtitle={isAr ? 'الرواتب وسجل العمليات والإعدادات' : 'Maaş, işlem geçmişi ve sistem ayarları'}
      />

      <div className="space-y-4 px-4 pt-4">
        <FilterPanel
          ariaLabel={isAr ? 'أقسام الإدارة' : 'Yönetim bölümleri'}
          value={section}
          onChange={(v) => setSection(v as typeof section)}
          options={[
            { value: 'payroll', label: isAr ? 'الرواتب والفترة' : 'Maaş & Dönem' },
            { value: 'audit', label: isAr ? 'سجل العمليات' : 'İşlem Geçmişi' },
            { value: 'settings', label: isAr ? 'الإعدادات' : 'Ayarlar' },
          ]}
        />

        {section === 'payroll' && (
          <div className="space-y-3">
            <StatusCard
              title={isAr ? 'قفل الفترة (ديسمبر 2026)' : 'Dönem Kilidi (Aralık 2026)'}
              badgeText={
                locked
                  ? isAr ? 'مغلق' : 'Kilitli'
                  : isAr ? 'مفتوح' : 'Açık'
              }
              badgeIcon={locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              tone={locked ? 'warning' : 'success'}
            >
              <p className="text-xs text-[var(--text-secondary)] mb-3">
                {isAr
                  ? 'عند إغلاق الفترة، لا يمكن التعديل إلا بمراجعة مصرح بها من صاحب العمل.'
                  : 'Dönem kilitlendiğinde yalnızca işletme sahibinin açık revizyon izni ile değişiklik yapılabilir.'}
              </p>
              <ActionButton
                variant={locked ? 'secondary' : 'warning'}
                size="sm"
                fullWidth
                onClick={handleToggleLock}
              >
                {locked
                  ? isAr ? 'فتح قفل الفترة' : 'Dönem Kilidini Aç'
                  : isAr ? 'إغلاق الفترة' : 'Dönemi Kilitle'}
              </ActionButton>
            </StatusCard>

            {payrollList.map((p) => (
              <StatusCard
                key={p.personId}
                title={p.personName}
                badgeText={`${p.approvedNet.toFixed(2)} ${p.currency}`}
                badgeIcon={<Banknote className="h-3.5 w-3.5" />}
                tone="info"
              >
                <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                  <p>
                    {isAr ? 'المدفوع:' : 'Ödenen:'} {p.paidAmount.toFixed(2)} {p.currency} ·{' '}
                    {isAr ? 'المتبقي:' : 'Kalan:'} {p.remainingBalance.toFixed(2)} {p.currency}
                  </p>
                  <p>
                    {isAr ? 'آخر دفعة:' : 'Son Ödeme:'}{' '}
                    {p.payments[p.payments.length - 1]?.date ?? '—'}
                  </p>
                </div>
              </StatusCard>
            ))}
          </div>
        )}

        {section === 'audit' && (
          <div className="space-y-2.5">
            {auditLogs.map((a) => (
              <StatusCard
                key={a.id}
                title={a.action}
                badgeText={formatTimeTR(a.timestampMs)}
                badgeIcon={<History className="h-3 w-3" />}
              >
                <div className="space-y-1 text-xs">
                  <p className="font-semibold">
                    {a.actorName} ({a.actorRole})
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    {isAr ? 'الهدف:' : 'Hedef:'} {a.target}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    {isAr ? 'السابق:' : 'Önceki:'} {a.beforeValue} →{' '}
                    {isAr ? 'الجديد:' : 'Yeni:'} {a.afterValue}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {formatDateTR(a.timestampMs)}
                  </p>
                </div>
              </StatusCard>
            ))}
          </div>
        )}

        {section === 'settings' && (
          <div className="space-y-3">
            <StatusCard
              title={isAr ? 'مركز الإعدادات' : 'Ayarlar Merkezi'}
              badgeIcon={<Settings className="h-3.5 w-3.5" />}
              badgeText="Asia/Amman · JO"
            >
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li>• {isAr ? 'الشركة: DAHAB GROUP / DAHAB SHOES' : 'Şirket: DAHAB GROUP / DAHAB SHOES'}</li>
                <li>• {isAr ? 'بداية الأسبوع: الأحد · نظام 24 ساعة' : 'Hafta Başlangıcı: Pazar · Saat: 24 saat'}</li>
                <li>• {isAr ? 'نطاق GPS الافتراضي: 50 متر (يتطلب تأكيداً ميدانياً)' : 'GPS Varsayılan Yarıçapı: 50 m (saha doğrulaması zorunlu)'}</li>
                <li>• {isAr ? 'تقويم العطل الرسمية: الأردن (JO) 2026–2027' : 'Resmî Tatil Takvimi: Ürdün (JO) 2026–2027'}</li>
                <li>• {isAr ? 'حالة النسخ الاحتياطي: نسخ احتياطي مشفر تلقائي' : 'Yedekleme Durumu: Şifreli otomatik yedekleme planlı'}</li>
              </ul>
            </StatusCard>

            <ActionButton variant="danger" fullWidth onClick={logout}>
              <LogOut className="h-4 w-4" />
              {t.actions.logout}
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  );
}
