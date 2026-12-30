import { useState } from 'react';
import { Lock, Unlock, LogOut, History, Settings, Banknote } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { FilterPanel } from '@/components/forms/FormControls';
import { ActionButton } from '@/components/ui/ActionButton';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/app/AuthContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';
import { formatDateTR, formatTimeTR } from '@/lib/utils';

export function OwnerMorePage() {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const [section, setSection] = useState<'payroll' | 'audit' | 'settings'>('payroll');
  const [locked, setLocked] = useState(isUsingDemoMode() ? demoStore.isPeriodLocked() : false);

  const payrollList = isUsingDemoMode() ? demoStore.getPayroll() : [];
  const auditLogs = isUsingDemoMode() ? demoStore.getAuditLogs() : [];

  const handleToggleLock = () => {
    if (!isUsingDemoMode()) return;
    const next = demoStore.togglePeriodLock();
    setLocked(next);
    showToast(next ? 'Dönem kilitlendi.' : 'Dönem kilidi açıldı.', next ? 'warning' : 'success');
  };

  return (
    <div className="pb-6">
      <PageHeader title="Yönetim ve Ayarlar" subtitle="Maaş, işlem geçmişi ve sistem ayarları" />

      <div className="space-y-4 px-4 pt-4">
        <FilterPanel
          ariaLabel="Yönetim bölümleri"
          value={section}
          onChange={(v) => setSection(v as typeof section)}
          options={[
            { value: 'payroll', label: 'Maaş & Dönem' },
            { value: 'audit', label: 'İşlem Geçmişi' },
            { value: 'settings', label: 'Ayarlar' },
          ]}
        />

        {section === 'payroll' && (
          <div className="space-y-3">
            <StatusCard
              title="Dönem Kilidi (Aralık 2026)"
              badgeText={locked ? 'Kilitli' : 'Açık'}
              badgeIcon={locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              tone={locked ? 'warning' : 'success'}
            >
              <p className="text-xs text-[var(--text-secondary)] mb-3">
                Dönem kilitlendiğinde yalnızca işletme sahibinin açık revizyon izni ile değişiklik yapılabilir.
              </p>
              <ActionButton
                variant={locked ? 'secondary' : 'warning'}
                size="sm"
                fullWidth
                onClick={handleToggleLock}
              >
                {locked ? 'Dönem Kilidini Aç' : 'Dönemi Kilitle'}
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
                  <p>Ödenen: {p.paidAmount.toFixed(2)} {p.currency} · Kalan: {p.remainingBalance.toFixed(2)} {p.currency}</p>
                  <p>Son Ödeme: {p.payments[p.payments.length - 1]?.date ?? '—'}</p>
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
                  <p className="font-semibold">{a.actorName} ({a.actorRole})</p>
                  <p className="text-[var(--text-secondary)]">Hedef: {a.target}</p>
                  <p className="text-[var(--text-secondary)]">
                    Önceki: {a.beforeValue} → Yeni: {a.afterValue}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{formatDateTR(a.timestampMs)}</p>
                </div>
              </StatusCard>
            ))}
          </div>
        )}

        {section === 'settings' && (
          <div className="space-y-3">
            <StatusCard
              title="Ayarlar Merkezi"
              badgeIcon={<Settings className="h-3.5 w-3.5" />}
              badgeText="Asia/Amman · JO"
            >
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li>• Şirket: DAHAB GROUP / DAHAB SHOES (Demo)</li>
                <li>• Hafta Başlangıcı: Pazar · Saat: 24 saat</li>
                <li>• GPS Varsayılan Yarıçapı: 50 m (saha doğrulaması zorunlu)</li>
                <li>• Resmî Tatil Takvimi: Ürdün (JO) 2026–2027</li>
                <li>• Yedekleme Durumu: Şifreli otomatik yedekleme planlı</li>
              </ul>
            </StatusCard>

            <ActionButton variant="danger" fullWidth onClick={logout}>
              <LogOut className="h-4 w-4" />
              Güvenli Çıkış
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  );
}
