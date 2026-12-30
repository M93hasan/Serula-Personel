import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ShieldCheck, AlertTriangle } from 'lucide-react';
import { MobileShell } from '@/layouts/MobileShell';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusCard } from '@/components/shared/StatusCard';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { DEMO_ACCOUNTS } from '@/mocks/demoData';
import { isDemoModeAvailable } from '@/services/serulaService';
import { ApiClientError, liveApiClient } from '@/services/apiClient';
import { useToast } from '@/components/ui/ToastNotification';

const loginSchema = z.object({
  username: z.string().min(2, 'Geçerli bir kullanıcı adı girin.'),
  password: z.string().min(4, 'Şifre en az 4 karakter olmalıdır.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { loginDemo, loginLive, sessionExpired } = useAuth();
  const { t, lang, toggleLang } = useLanguage();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [liveAccounts, setLiveAccounts] = useState<
    Array<{ id: string; name: string; role: string; storeId?: string }>
  >([]);
  const demoAvailable = isDemoModeAvailable();

  useEffect(() => {
    if (demoAvailable) return;
    liveApiClient
      .getTestAccounts()
      .then(setLiveAccounts)
      .catch(() => setLiveAccounts([]));
  }, [demoAvailable]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      if (demoAvailable) {
        await loginDemo(values.username, values.password);
        showToast(lang === 'ar' ? 'تم فتح الجلسة التجريبية.' : 'Demo oturumu açıldı.', 'success');
      } else {
        await loginLive(values.username, values.password);
        showToast(lang === 'ar' ? 'تم تسجيل الدخول بنجاح.' : 'Giriş başarılı.', 'success');
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
      } else {
        setServerError(lang === 'ar' ? 'تعذر الاتصال. يرجى المحاولة مرة أخرى.' : 'Bağlantı kurulamadı. Lütfen tekrar deneyin.');
      }
    }
  };

  const quickDemoLogin = async (username: string, password: string) => {
    setValue('username', username);
    setValue('password', password);
    setServerError(null);
    try {
      if (demoAvailable) {
        await loginDemo(username, password);
        showToast(lang === 'ar' ? 'تم بدء الجلسة التجريبية.' : 'Demo oturumu başlatıldı.', 'success');
      } else {
        await loginLive(username, password);
        showToast(lang === 'ar' ? 'تم تسجيل الدخول بنجاح.' : 'Giriş başarılı.', 'success');
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Giriş başarısız.');
    }
  };

  return (
    <MobileShell>
      <div className="flex min-h-full flex-col justify-center px-5 py-6">
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === 'tr' ? 'Dil değiştir: العربية' : 'تغيير اللغة: Türkçe'}
            className="min-h-[40px] rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-muted)] cursor-pointer"
          >
            {lang === 'tr' ? 'العربية (AR)' : 'Türkçe (TR)'}
          </button>
        </div>

        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-primary)] text-white shadow-sm">
            <ShieldCheck className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{t.appName}</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {t.appSubtitle}
          </p>
        </div>

        {sessionExpired && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-2xl border border-[var(--status-warning)]/30 bg-[var(--status-warning-bg)] p-3 text-xs font-medium text-[var(--status-warning)]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{t.login.sessionExpired}</span>
          </div>
        )}

        <StatusCard>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="login-username" className="mb-1 block text-xs font-semibold">
                {t.login.emailLabel}
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                placeholder="saqer / wady / majid"
                {...register('username')}
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
              />
              {errors.username && (
                <p className="mt-1 text-xs text-[var(--status-error)]">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1 block text-xs font-semibold">
                {t.login.passwordLabel}
              </label>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] ps-3 pe-11 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute end-1 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--text-secondary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[var(--status-error)]">{errors.password.message}</p>
              )}
            </div>

            {serverError && (
              <div
                role="alert"
                className="rounded-xl bg-[var(--status-error-bg)] px-3 py-2.5 text-xs font-medium text-[var(--status-error)]"
              >
                {serverError}
              </div>
            )}

            <ActionButton type="submit" fullWidth size="lg" loading={isSubmitting}>
              {t.actions.login}
            </ActionButton>
          </form>
        </StatusCard>

        {demoAvailable && (
          <div className="mt-5 space-y-2">
            <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {t.login.quickDemoTitle}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.session.id}
                  type="button"
                  onClick={() => void quickDemoLogin(acc.username, acc.password)}
                  className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-start text-xs hover:bg-[var(--bg-muted)] cursor-pointer"
                >
                  <div className="font-semibold truncate">{acc.session.name}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {acc.session.role === 'employee'
                      ? t.roles.employee
                      : acc.session.role === 'manager'
                        ? t.roles.manager
                        : acc.session.role === 'admin'
                          ? t.roles.admin
                          : acc.session.company === 'cmp_other_demo'
                            ? 'Şirket B (İzole)'
                            : t.roles.owner}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {!demoAvailable && liveAccounts.length > 0 && (
          <div className="mt-5 space-y-2">
            <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {lang === 'ar' ? 'حسابات الاختبار السريع (D1)' : 'Hızlı Test Girişi (D1)'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {liveAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => void quickDemoLogin(acc.id, '1234')}
                  className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-start text-xs hover:bg-[var(--bg-muted)] cursor-pointer"
                >
                  <div className="font-semibold truncate">{acc.name}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {acc.role === 'owner'
                      ? t.roles.owner
                      : acc.role === 'manager'
                        ? t.roles.manager
                        : t.roles.employee}
                    {acc.storeId ? ` · ${acc.storeId}` : ''}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </MobileShell>
  );
}
