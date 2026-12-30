import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { EmployeeAvatar } from '@/components/shared/EmployeeAvatar';
import { SearchInput, FilterPanel } from '@/components/forms/FormControls';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { EmptyState, LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useAuth } from '@/app/AuthContext';
import { useLanguage } from '@/app/LanguageContext';
import { serulaService, isUsingDemoMode } from '@/services/serulaService';
import { demoStore } from '@/services/demoStore';
import type { PersonDto } from '@/types/api';

type DetailTab = 'general' | 'shifts' | 'timesheet' | 'leaves' | 'payroll' | 'advances' | 'docs' | 'audit';

export function OwnerStaffPage() {
  const { session } = useAuth();
  const { t, lang } = useLanguage();
  const isAr = lang === 'ar';
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('ALL');
  const [activeFilter, setActiveFilter] = useState('active');
  const [selectedPerson, setSelectedPerson] = useState<PersonDto | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>('general');

  const peopleQuery = useQuery({
    queryKey: ['people', 'ALL', session?.company],
    queryFn: () => serulaService.getPeople(''),
  });

  const filtered = (peopleQuery.data ?? []).filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchStore = storeFilter === 'ALL' || p.storeId === storeFilter || p.tempStoreId === storeFilter;
    const matchActive =
      activeFilter === 'all' ||
      (activeFilter === 'active' ? p.active !== false : p.active === false);
    return matchSearch && matchStore && matchActive;
  });

  const auditLogs = isUsingDemoMode() ? demoStore.getAuditLogs() : [];
  const payrollList = isUsingDemoMode() && session?.payroll ? demoStore.getPayroll() : [];
  const docs = isUsingDemoMode() ? demoStore.getDocuments() : [];

  return (
    <div className="pb-6">
      <PageHeader
        title={isAr ? 'إدارة الموظفين' : 'Personel Yönetimi'}
        subtitle={isAr ? 'جميع المتاجر · تُحفظ السجلات السابقة' : 'Tüm mağazalar · Geçmiş kayıtlar korunur'}
      />

      <div className="space-y-3 px-4 pt-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={isAr ? 'ابحث بالاسم...' : 'Ad, soyad ile ara...'}
        />

        <FilterPanel
          ariaLabel={isAr ? 'تصفية المتجر' : 'Mağaza filtresi'}
          value={storeFilter}
          onChange={setStoreFilter}
          options={[
            { value: 'ALL', label: isAr ? 'الكل' : 'Tümü' },
            { value: 'DAH-IRB', label: 'Irbid' },
            { value: 'DAH-MEC', label: 'Mecca Mall' },
            { value: 'DAH-ABD', label: 'Abdali Mall' },
          ]}
        />

        <FilterPanel
          ariaLabel={isAr ? 'تصفية الحالة' : 'Aktiflik filtresi'}
          value={activeFilter}
          onChange={setActiveFilter}
          options={[
            { value: 'active', label: isAr ? 'نشط' : 'Aktif' },
            { value: 'inactive', label: isAr ? 'منتهي الخدمة' : 'İşten Ayrılan' },
            { value: 'all', label: isAr ? 'الجميع' : 'Hepsi' },
          ]}
        />

        {peopleQuery.isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <EmptyState title={isAr ? 'لا يوجد موظفون مطابقون' : 'Eşleşen personel yok'} />
        ) : (
          <div className="space-y-2">
            {filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPerson(p);
                  setDetailTab('general');
                }}
                className="flex w-full items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 text-start hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <EmployeeAvatar name={p.name} size="md" />
                <div className="min-w-0 flex-1 text-xs">
                  <p className="truncate text-sm font-bold">{p.name}</p>
                  <p className="text-[var(--text-secondary)]">
                    {p.title ?? (p.role === 'owner' ? t.roles.owner : p.role === 'manager' ? t.roles.manager : t.roles.employee)} · {p.storeId}
                    {p.tempStoreId ? ` (${isAr ? 'مؤقت:' : 'Geçici:'} ${p.tempStoreId})` : ''}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--text-secondary)] shrink-0 rtl:rotate-180" />
              </button>
            ))}
          </div>
        )}
      </div>

      <BottomSheet
        open={selectedPerson !== null}
        onClose={() => setSelectedPerson(null)}
        title={selectedPerson?.name ?? (isAr ? 'تفاصيل الموظف' : 'Personel Detayı')}
      >
        {selectedPerson && (
          <div className="space-y-3 text-xs">
            <FilterPanel
              ariaLabel={isAr ? 'تبويبات تفاصيل الموظف' : 'Personel detay sekmeleri'}
              value={detailTab}
              onChange={(v) => setDetailTab(v as DetailTab)}
              options={[
                { value: 'general', label: isAr ? 'عام' : 'Genel' },
                { value: 'shifts', label: isAr ? 'المناوبات' : 'Vardiyalar' },
                { value: 'timesheet', label: isAr ? 'الدوام' : 'Puantaj' },
                { value: 'leaves', label: isAr ? 'الإجازات' : 'İzinler' },
                { value: 'payroll', label: isAr ? 'الرواتب' : 'Maaşlar' },
                { value: 'advances', label: isAr ? 'السلف' : 'Avanslar' },
                { value: 'docs', label: isAr ? 'المستندات' : 'Belgeler' },
                { value: 'audit', label: isAr ? 'السجل' : 'Geçmiş' },
              ]}
            />

            {detailTab === 'general' && (
              <StatusCard>
                <div className="space-y-1.5">
                  <p><span className="text-[var(--text-secondary)]">{isAr ? 'الرقم الوظيفي:' : 'Personel No:'}</span> {selectedPerson.id}</p>
                  <p><span className="text-[var(--text-secondary)]">{isAr ? 'المسمى:' : 'Görev:'}</span> {selectedPerson.title ?? t.roles.employee}</p>
                  <p><span className="text-[var(--text-secondary)]">{isAr ? 'المتجر:' : 'Mağaza:'}</span> {selectedPerson.storeId}</p>
                  {selectedPerson.tempStoreId && (
                    <p><span className="text-[var(--text-secondary)]">{isAr ? 'تكليف مؤقت:' : 'Geçici Görev:'}</span> {selectedPerson.tempStoreId} ({selectedPerson.tempAssignmentRange})</p>
                  )}
                  <p><span className="text-[var(--text-secondary)]">{isAr ? 'ساعات الأسبوع:' : 'Haftalık Süre:'}</span> {selectedPerson.weeklyHours ?? 48} {isAr ? 'ساعة' : 'saat'}</p>
                  <p><span className="text-[var(--text-secondary)]">{isAr ? 'تاريخ التعيين:' : 'İşe Giriş:'}</span> {selectedPerson.hireDate ?? '—'}</p>
                  <p><span className="text-[var(--text-secondary)]">{isAr ? 'الحالة:' : 'Durum:'}</span> {selectedPerson.active === false ? (isAr ? 'منتهي الخدمة (أرشيف)' : 'İşten Ayrıldı (Arşiv)') : (isAr ? 'نشط' : 'Aktif')}</p>
                </div>
              </StatusCard>
            )}

            {detailTab === 'shifts' && (
              <StatusCard title={isAr ? 'ملخص المناوبات' : 'Vardiya Özeti'}>
                <p>{isAr ? 'المناوبة المخططة:' : 'Planlanan vardiya:'} {selectedPerson.shiftLabel ?? '10:00–18:00'}</p>
              </StatusCard>
            )}

            {detailTab === 'timesheet' && (
              <StatusCard title={isAr ? 'ملخص الدوام' : 'Puantaj Özeti'}>
                <p>{isAr ? 'عمل اليوم:' : 'Bugün çalışma:'} {Math.round((selectedPerson.workedMs ?? 0) / 3600000)} {isAr ? 'ساعة' : 'saat'}</p>
              </StatusCard>
            )}

            {detailTab === 'leaves' && (
              <StatusCard title={isAr ? 'رصيد الإجازات' : 'İzin Bakiyesi'}>
                <p>{isAr ? 'المتبقي: 11 يوم · المستخدم: 3 أيام' : 'Kalan yıllık izin: 11 gün · Kullanılan: 3 gün'}</p>
              </StatusCard>
            )}

            {detailTab === 'payroll' && (
              <StatusCard title={isAr ? 'الراتب المعتمد' : 'Onaylı Maaş'}>
                {payrollList.find((p) => p.personId === selectedPerson.id) ? (
                  <p>
                    {isAr ? 'الصافي المعتمد:' : 'Onaylı Net:'}{' '}
                    {payrollList.find((p) => p.personId === selectedPerson.id)?.approvedNet.toFixed(2)}{' '}
                    JOD
                  </p>
                ) : (
                  <p className="text-[var(--text-secondary)]">
                    {isAr ? 'لا يوجد سجل معتمد لهذه الفترة.' : 'Bu dönem için onaylı kayıt yok.'}
                  </p>
                )}
              </StatusCard>
            )}

            {detailTab === 'advances' && (
              <StatusCard title={isAr ? 'سجل السلف' : 'Avans Kayıtları'}>
                <p className="text-[var(--text-secondary)]">
                  {isAr ? 'تُعرض حركات السلف في سجل المدفوعات.' : 'Avans hareketleri ödeme geçmişinde listelenir.'}
                </p>
              </StatusCard>
            )}

            {detailTab === 'docs' && (
              <StatusCard title={isAr ? 'مستندات الموظف' : 'Personel Belgeleri'}>
                {docs.map((d) => (
                  <p key={d.id} className="py-1">• {d.title} ({d.sizeLabel})</p>
                ))}
              </StatusCard>
            )}

            {detailTab === 'audit' && (
              <StatusCard title={isAr ? 'سجل العمليات' : 'İşlem Geçmişi'}>
                {auditLogs.slice(0, 3).map((a) => (
                  <p key={a.id} className="py-1">• {a.action}: {a.target}</p>
                ))}
              </StatusCard>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
