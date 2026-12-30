import { LogOut, Globe, Shield } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { useTheme, type ThemeMode } from '@/app/ThemeContext';

export function AdminSettingsPage() {
  const { logout } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();

  return (
    <div className="pb-6">
      <PageHeader title={t.admin.systemTitle} subtitle="Asia/Amman · JO · TR / AR" />

      <div className="space-y-4 px-4 pt-4">
        <StatusCard
          title={lang === 'ar' ? 'لغة الواجهة (TR / العربية)' : 'Arayüz Dili (TR / العربية)'}
          badgeIcon={<Globe className="h-3.5 w-3.5" />}
          badgeText={lang === 'ar' ? 'العربية (RTL)' : 'Türkçe (LTR)'}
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

        <StatusCard
          title={t.admin.gpsDefaults}
          badgeIcon={<Shield className="h-3.5 w-3.5" />}
          badgeText="50 m · 30 m · 60 s"
        >
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <li>• {lang === 'ar' ? 'نصف قطر المتجر الافتراضي: 50 متر' : 'Varsayılan mağaza yarıçapı: 50 m'}</li>
            <li>• {lang === 'ar' ? 'أقصى دقة مقبولة: 30 متر' : 'Maksimum kabul edilen GPS hatası: 30 m'}</li>
            <li>• {lang === 'ar' ? 'صلاحية بيانات الموقع: 60 ثانية' : 'Konum güncelliği sınırı: 60 saniye'}</li>
            <li>• {lang === 'ar' ? 'بداية الأسبوع: الأحد (بتوقيت عمّان)' : 'Hafta başlangıcı: Pazar (Asia/Amman)'}</li>
          </ul>
        </StatusCard>

        <ActionButton variant="danger" fullWidth onClick={logout}>
          <LogOut className="h-4 w-4" />
          {t.actions.logout}
        </ActionButton>
      </div>
    </div>
  );
}
