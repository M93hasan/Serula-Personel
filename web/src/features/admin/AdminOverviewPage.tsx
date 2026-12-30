import { ShieldCheck, Building2, Users, Server, History } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { useLanguage } from '@/app/LanguageContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';
import { formatDateTR, formatTimeTR } from '@/lib/utils';

export function AdminOverviewPage() {
  const { t, lang } = useLanguage();
  const companies = isUsingDemoMode() ? demoStore.getCompanies() : [];
  const users = isUsingDemoMode() ? demoStore.getAllUsersAdmin() : [];
  const auditLogs = isUsingDemoMode() ? demoStore.getAuditLogs() : [];
  const totalStores = companies.reduce((acc, c) => acc + c.storeCount, 0);

  return (
    <div className="pb-6">
      <PageHeader title={t.admin.overviewTitle} subtitle={t.admin.overviewSubtitle} />

      <div className="space-y-4 px-4 pt-4">
        <StatusCard
          title={t.admin.systemHealth}
          badgeText={t.admin.healthy}
          badgeIcon={<Server className="h-3.5 w-3.5" />}
          tone="success"
        >
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-[var(--bg-app)] p-2.5">
              <Building2 className="mx-auto mb-1 h-4 w-4 text-[var(--accent-primary)]" />
              <p className="text-lg font-bold">{companies.length}</p>
              <p className="text-[var(--text-secondary)]">{t.admin.totalCompanies}</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-app)] p-2.5">
              <ShieldCheck className="mx-auto mb-1 h-4 w-4 text-[var(--status-success)]" />
              <p className="text-lg font-bold">{totalStores}</p>
              <p className="text-[var(--text-secondary)]">{t.admin.totalStores}</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-app)] p-2.5">
              <Users className="mx-auto mb-1 h-4 w-4 text-[var(--status-info)]" />
              <p className="text-lg font-bold">{users.length}</p>
              <p className="text-[var(--text-secondary)]">{t.admin.totalUsers}</p>
            </div>
          </div>
        </StatusCard>

        <StatusCard
          title={lang === 'ar' ? 'حالة البنية التحتية (Cloudflare)' : 'Altyapı Durumu (Cloudflare)'}
          badgeText="Workers + D1"
          tone="info"
        >
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <li>• {lang === 'ar' ? 'بوابة الويب: dahab.serula.site (نشط)' : 'Web Yayını: dahab.serula.site (Aktif)'}</li>
            <li>• {lang === 'ar' ? 'عزل الشركات: مفعّل على مستوى قاعدة البيانات' : 'Şirket İzolasyonu: Veritabanı seviyesinde aktif'}</li>
            <li>• {lang === 'ar' ? 'النسخ الاحتياطي: مشفر ومجدول' : 'Yedekleme: Şifreli ve zamanlanmış'}</li>
          </ul>
        </StatusCard>

        <StatusCard title={t.admin.auditTitle} badgeIcon={<History className="h-3.5 w-3.5" />}>
          <div className="space-y-2 text-xs">
            {auditLogs.map((a) => (
              <div key={a.id} className="rounded-xl bg-[var(--bg-app)] p-2.5">
                <div className="flex justify-between font-semibold">
                  <span>{a.action}</span>
                  <span className="text-[var(--text-secondary)]">
                    {formatDateTR(a.timestampMs)} {formatTimeTR(a.timestampMs)}
                  </span>
                </div>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  {a.actorName} · {a.target}
                </p>
              </div>
            ))}
          </div>
        </StatusCard>
      </div>
    </div>
  );
}
