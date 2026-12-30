import { LogOut, Shield, FileText, Globe } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { EmployeeAvatar } from '@/components/shared/EmployeeAvatar';
import { ActionButton } from '@/components/ui/ActionButton';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { useTheme, type ThemeMode } from '@/app/ThemeContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';

export function EmployeeProfilePage() {
  const { session, logout } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();
  const docs = isUsingDemoMode() ? demoStore.getDocuments() : [];

  return (
    <div className="pb-6">
      <PageHeader title={t.nav.employee.profile} subtitle={lang === 'ar' ? 'المعلومات الشخصية والتفضيلات' : 'Kişisel bilgiler ve tercihler'} />

      <div className="space-y-4 px-4 pt-4">
        <StatusCard>
          <div className="flex items-center gap-3">
            <EmployeeAvatar name={session?.name ?? 'Personel'} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-base font-bold">{session?.name ?? session?.id}</p>
              <p className="text-xs text-[var(--text-secondary)]">
                {session?.id} · {session?.authorizedStores?.[0] ?? 'DAH-MEC'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {session?.zone ?? 'Asia/Amman'}
              </p>
            </div>
          </div>
        </StatusCard>

        <StatusCard
          title={lang === 'ar' ? 'اللغة (TR / العربية)' : 'Dil Seçimi (TR / العربية)'}
          badgeIcon={<Globe className="h-3.5 w-3.5" />}
          badgeText={lang === 'ar' ? 'العربية' : 'Türkçe'}
          tone="info"
        >
          <div className="grid grid-cols-2 gap-2">
            <ActionButton
              variant={lang === 'tr' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setLang('tr')}
            >
              Türkçe (TR)
            </ActionButton>
            <ActionButton
              variant={lang === 'ar' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setLang('ar')}
            >
              العربية (AR)
            </ActionButton>
          </div>
        </StatusCard>

        <StatusCard title={lang === 'ar' ? 'المظهر' : 'Tema Tercihi'}>
          <div className="grid grid-cols-3 gap-2">
            {(['system', 'light', 'dark'] as ThemeMode[]).map((m) => (
              <ActionButton
                key={m}
                variant={theme === m ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setTheme(m)}
              >
                {m === 'system'
                  ? lang === 'ar'
                    ? 'النظام'
                    : 'Sistem'
                  : m === 'light'
                    ? lang === 'ar'
                      ? 'فاتح'
                      : 'Açık'
                    : lang === 'ar'
                      ? 'داكن'
                      : 'Koyu'}
              </ActionButton>
            ))}
          </div>
        </StatusCard>

        <StatusCard title={lang === 'ar' ? 'مستنداتي' : 'Belgelerim'}>
          <div className="space-y-2 text-xs">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-xl bg-[var(--bg-app)] p-2.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{doc.title}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {doc.category} · {doc.uploadedAt}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] text-[var(--text-secondary)] shrink-0">
                  {doc.sizeLabel}
                </span>
              </div>
            ))}
          </div>
        </StatusCard>

        <StatusCard title={lang === 'ar' ? 'أمان الحساب' : 'Hesap Güvenliği'}>
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mb-3">
            <Shield className="h-4 w-4 text-[var(--status-success)] shrink-0" />
            <span>
              {lang === 'ar'
                ? 'الجلسات محققة من الخادم ومعزولة حسب الشركة.'
                : 'Oturumlar sunucu doğrulamalı ve şirket kapsamıyla izole edilmiştir.'}
            </span>
          </div>
          <ActionButton variant="danger" fullWidth onClick={logout}>
            <LogOut className="h-4 w-4" />
            {t.actions.logout}
          </ActionButton>
        </StatusCard>
      </div>
    </div>
  );
}
