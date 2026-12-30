import { useState } from 'react';
import { Plus, Building2, CheckCircle2, PauseCircle } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useToast } from '@/components/ui/ToastNotification';
import { useLanguage } from '@/app/LanguageContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';

export function AdminCompaniesPage() {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();
  const [, setTick] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('JOD');

  const companies = isUsingDemoMode() ? demoStore.getCompanies() : [];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !isUsingDemoMode()) return;
    demoStore.addCompany({
      id: `cmp_${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      country: 'JO',
      timezone: 'Asia/Amman',
      currency,
      active: true,
    });
    setName('');
    setAddOpen(false);
    setTick((x) => x + 1);
    showToast(lang === 'ar' ? 'تمت إضافة الشركة بنجاح.' : 'Yeni şirket eklendi.', 'success');
  };

  return (
    <div className="pb-6">
      <PageHeader
        title={t.admin.companiesTitle}
        subtitle={`${companies.length} ${t.admin.totalCompanies}`}
        rightSlot={
          <ActionButton size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            {lang === 'ar' ? 'إضافة' : 'Ekle'}
          </ActionButton>
        }
      />

      <div className="space-y-3 px-4 pt-4">
        {companies.map((c) => (
          <StatusCard
            key={c.id}
            title={c.name}
            badgeText={
              c.active
                ? lang === 'ar'
                  ? 'نشط'
                  : 'Aktif'
                : lang === 'ar'
                  ? 'معلق'
                  : 'Askıda'
            }
            badgeIcon={
              c.active ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <PauseCircle className="h-3.5 w-3.5" />
              )
            }
            tone={c.active ? 'success' : 'warning'}
          >
            <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              <p className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  ID: {c.id} · {c.country} · {c.timezone} · {c.currency}
                </span>
              </p>
              <p>
                {t.admin.totalStores}: {c.storeCount} · {t.admin.totalUsers}: {c.userCount}
              </p>
            </div>
            <ActionButton
              variant="secondary"
              size="sm"
              fullWidth
              className="mt-3"
              onClick={() => {
                demoStore.toggleCompanyActive(c.id);
                setTick((x) => x + 1);
                showToast(
                  lang === 'ar' ? 'تم تحديث حالة الشركة.' : 'Şirket durumu güncellendi.',
                  'info',
                );
              }}
            >
              {c.active
                ? lang === 'ar'
                  ? 'تعليق الشركة'
                  : 'Şirketi Askıya Al'
                : lang === 'ar'
                  ? 'تفعيل الشركة'
                  : 'Şirketi Aktifleştir'}
            </ActionButton>
          </StatusCard>
        ))}
      </div>

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title={t.admin.addCompany}>
        <form onSubmit={handleAdd} className="space-y-3 text-xs">
          <label className="block font-semibold">
            {lang === 'ar' ? 'اسم الشركة' : 'Şirket Adı'}
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: متاجر النور' : 'Örn: Serula Test A.Ş.'}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            />
          </label>
          <label className="block font-semibold">
            {lang === 'ar' ? 'العملة' : 'Para Birimi'}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            >
              <option value="JOD">JOD (Ürdün Dinarı)</option>
              <option value="TRY">TRY (Türk Lirası)</option>
              <option value="USD">USD</option>
            </select>
          </label>
          <ActionButton type="submit" fullWidth>
            {t.actions.save}
          </ActionButton>
        </form>
      </BottomSheet>
    </div>
  );
}
