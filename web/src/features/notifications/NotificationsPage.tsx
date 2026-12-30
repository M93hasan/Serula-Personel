import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { EmptyState } from '@/components/shared/FeedbackStates';
import { useToast } from '@/components/ui/ToastNotification';
import { useLanguage } from '@/app/LanguageContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';
import { formatDateTR, formatTimeTR } from '@/lib/utils';

export function NotificationsPage() {
  const { showToast } = useToast();
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const [, setTick] = useState(0);

  const items = isUsingDemoMode() ? demoStore.getNotifications() : [];

  const handleMarkAll = () => {
    demoStore.markAllNotificationsRead();
    setTick((t) => t + 1);
    showToast(
      isAr ? 'تم تحديد جميع الإشعارات كمقروءة.' : 'Tüm bildirimler okundu işaretlendi.',
      'success',
    );
  };

  return (
    <div className="pb-6">
      <PageHeader
        title={isAr ? 'الإشعارات' : 'Bildirimler'}
        subtitle={isAr ? 'المناوبات والموافقات وإعلانات الشركة' : 'Vardiya, onay ve şirket duyuruları'}
        rightSlot={
          items.some((i) => !i.read) ? (
            <ActionButton variant="ghost" size="sm" onClick={handleMarkAll}>
              <CheckCheck className="h-4 w-4" />
              {isAr ? 'مقروء' : 'Okundu'}
            </ActionButton>
          ) : undefined
        }
      />

      <div className="space-y-3 px-4 pt-4">
        {items.length === 0 ? (
          <EmptyState
            title={isAr ? 'لا توجد إشعارات' : 'Bildirim bulunmuyor'}
            description={isAr ? 'ستظهر الإشعارات الجديدة هنا.' : 'Yeni bildirimler burada görünecektir.'}
          />
        ) : (
          items.map((n) => (
            <StatusCard
              key={n.id}
              title={n.title}
              badgeText={n.read ? (isAr ? 'مقروء' : 'Okundu') : isAr ? 'جديد' : 'Yeni'}
              tone={n.read ? 'neutral' : 'info'}
            >
              <p className="text-xs text-[var(--text-secondary)]">{n.body}</p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <Bell className="h-3 w-3" />
                <span>
                  {formatDateTR(n.createdAtMs)} {formatTimeTR(n.createdAtMs)}
                </span>
              </div>
            </StatusCard>
          ))
        )}
      </div>
    </div>
  );
}
