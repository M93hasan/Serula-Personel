import { Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarRange, CheckSquare, MoreHorizontal } from 'lucide-react';
import { MobileShell } from '@/layouts/MobileShell';
import type { NavTabItem } from '@/components/navigation/BottomNavigation';
import { useLanguage } from '@/app/LanguageContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';

export function ManagerLayout() {
  const { t } = useLanguage();
  const pendingCount = isUsingDemoMode()
    ? demoStore.getCorrections('DAH-MEC').filter((c) => c.approved_event === null && !c.superseded).length
    : 0;

  const navItems: NavTabItem[] = [
    { to: '/manager', label: t.nav.manager.summary, icon: LayoutDashboard, end: true },
    { to: '/manager/staff', label: t.nav.manager.staff, icon: Users },
    { to: '/manager/shifts', label: t.nav.manager.shifts, icon: CalendarRange },
    { to: '/manager/approvals', label: t.nav.manager.approvals, icon: CheckSquare, badge: pendingCount },
    { to: '/manager/more', label: t.nav.manager.more, icon: MoreHorizontal },
  ];

  return (
    <MobileShell navItems={navItems}>
      <Outlet />
    </MobileShell>
  );
}
