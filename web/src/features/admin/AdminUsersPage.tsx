import { useState } from 'react';
import { Upload } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { EmployeeAvatar } from '@/components/shared/EmployeeAvatar';
import { SearchInput, FilterPanel } from '@/components/forms/FormControls';
import { ActionButton } from '@/components/ui/ActionButton';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useToast } from '@/components/ui/ToastNotification';
import { useLanguage } from '@/app/LanguageContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';
import { parsePersonnelCsv } from '@/lib/csvImport';

export function AdminUsersPage() {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [, setTick] = useState(0);
  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState('');

  const users = isUsingDemoMode() ? demoStore.getAllUsersAdmin() : [];
  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.companyName.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || (u.role ?? 'employee') === roleFilter;
    return matchSearch && matchRole;
  });

  const handleImport = () => {
    const parsed = parsePersonnelCsv(csvText);
    if (parsed.length === 0) {
      showToast(
        lang === 'ar' ? 'لم يتم العثور على صفوف صالحة.' : 'Geçerli personel satırı bulunamadı.',
        'warning',
      );
      return;
    }
    const count = demoStore.importUsersAdmin('cmp_dahab_demo', parsed);
    setCsvText('');
    setImportOpen(false);
    setTick((x) => x + 1);
    showToast(
      lang === 'ar' ? `تم استيراد ${count} موظف.` : `${count} personel içe aktarıldı.`,
      'success',
    );
  };

  return (
    <div className="pb-6">
      <PageHeader
        title={t.admin.usersTitle}
        subtitle={`${filtered.length} ${t.admin.totalUsers}`}
        rightSlot={
          <ActionButton size="sm" variant="secondary" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4" />
            {lang === 'ar' ? 'استيراد CSV' : 'CSV Yükle'}
          </ActionButton>
        }
      />

      <div className="space-y-3 px-4 pt-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={lang === 'ar' ? 'ابحث بالاسم أو الشركة...' : 'Ad veya şirket ara...'}
        />

        <FilterPanel
          ariaLabel={lang === 'ar' ? 'تصفية الدور' : 'Rol filtresi'}
          value={roleFilter}
          onChange={setRoleFilter}
          options={[
            { value: 'all', label: lang === 'ar' ? 'الكل' : 'Tümü' },
            { value: 'employee', label: t.roles.employee },
            { value: 'manager', label: t.roles.manager },
            { value: 'owner', label: t.roles.owner },
          ]}
        />

        <div className="space-y-2.5">
          {filtered.map((u) => {
            const isActive = u.active !== false;
            const roleLabel =
              u.role === 'owner'
                ? t.roles.owner
                : u.role === 'manager'
                  ? t.roles.manager
                  : t.roles.employee;
            return (
              <StatusCard
                key={`${u.companyId}-${u.id}`}
                badgeText={roleLabel}
                tone={isActive ? 'info' : 'neutral'}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <EmployeeAvatar name={u.name} size="sm" />
                    <div className="min-w-0 text-xs">
                      <p className="truncate font-bold">{u.name}</p>
                      <p className="truncate text-[var(--text-secondary)]">
                        {u.companyName} · {u.storeId}
                      </p>
                    </div>
                  </div>
                  <ActionButton
                    variant={isActive ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => {
                      demoStore.toggleUserActiveAdmin(u.companyId, u.id);
                      setTick((x) => x + 1);
                      showToast(
                        lang === 'ar' ? 'تم تحديث حالة المستخدم.' : 'Kullanıcı durumu güncellendi.',
                        'info',
                      );
                    }}
                  >
                    {isActive
                      ? lang === 'ar'
                        ? 'تعطيل'
                        : 'Pasifleştir'
                      : lang === 'ar'
                        ? 'تفعيل'
                        : 'Aktifleştir'}
                  </ActionButton>
                </div>
              </StatusCard>
            );
          })}
        </div>
      </div>

      <BottomSheet
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={lang === 'ar' ? 'استيراد الموظفين (CSV / Excel)' : 'Excel / CSV Personel Yükle'}
      >
        <div className="space-y-3 text-xs">
          <p className="text-[var(--text-secondary)]">
            {lang === 'ar'
              ? 'الصق محتوى ملف CSV أو اختر ملفاً (يدعم تنسيق جدول Google Sheets).'
              : 'Google Sheets veya Excel’den dışa aktarılan CSV dosyasını seçin veya yapıştırın.'}
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void file.text().then(setCsvText);
              }
            }}
            className="block w-full text-xs"
          />
          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="DAHAB Irbid,&#10;mudur ,...&#10;personal ,..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-xs font-mono"
          />
          <ActionButton fullWidth onClick={handleImport}>
            {lang === 'ar' ? 'استيراد الآن' : 'İçe Aktar'}
          </ActionButton>
        </div>
      </BottomSheet>
    </div>
  );
}
