import { useQuery } from '@tanstack/react-query';
import { LogOut, Lock } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { useAuth } from '@/app/AuthContext';
import { serulaService } from '@/services/serulaService';
import { formatDurationMs } from '@/lib/utils';

export function ManagerMorePage() {
  const { session, logout } = useAuth();
  const storeId = session?.authorizedStores?.[0] ?? 'DAH-MEC';

  const timesheetQuery = useQuery({
    queryKey: ['timesheet', storeId, 'emp_mec_1'],
    queryFn: () => serulaService.getTimesheet(storeId, 'emp_mec_1'),
  });

  return (
    <div className="pb-6">
      <PageHeader title="Puantaj ve Diğer" subtitle={`${storeId} · Müdür İşlemleri`} />

      <div className="space-y-4 px-4 pt-4">
        <StatusCard
          title="Mağaza Puantaj Özeti"
          badgeText={timesheetQuery.data?.locked ? 'Dönem Kilitli' : 'Açık Dönem'}
          badgeIcon={timesheetQuery.data?.locked ? <Lock className="h-3 w-3" /> : undefined}
          tone={timesheetQuery.data?.locked ? 'warning' : 'info'}
        >
          <div className="space-y-2 text-xs">
            {Object.entries(timesheetQuery.data?.work ?? {}).map(([d, ms]) => (
              <div key={d} className="flex justify-between rounded-xl bg-[var(--bg-app)] p-2.5">
                <span>{d.split('-').reverse().join('/')}</span>
                <span className="font-semibold">{formatDurationMs(ms)}</span>
              </div>
            ))}
          </div>
        </StatusCard>

        <ActionButton variant="danger" fullWidth onClick={logout}>
          <LogOut className="h-4 w-4" />
          Güvenli Çıkış
        </ActionButton>
      </div>
    </div>
  );
}
