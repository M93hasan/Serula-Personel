import { Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarRange, CheckSquare, MoreHorizontal } from 'lucide-react';
import { MobileShell } from '@/layouts/MobileShell';
import type { NavTabItem } from '@/components/navigation/BottomNavigation';
import { tr } from '@/locales/tr';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';

export function ManagerLayout() {
  const pendingCount = isUsingDemoMode()
    ? demoStore.getCorrections('DAH-MEC').filter((c) => c.approved_event === null && !c.superseded).length
    : 0;

  const navItems: NavTabItem[] = [
    { to: '/manager', label: tr.nav.manager.summary, icon: LayoutDashboard, end: true },
    { to: '/manager/staff', label: tr.nav.manager.staff, icon: Users },
    { to: '/manager/shifts', label: tr.nav.manager.shifts, icon: CalendarRange },
    { to: '/manager/approvals', label: tr.nav.manager.approvals, icon: CheckSquare, badge: pendingCount },
    { to: '/manager/more', label: tr.nav.manager.more, icon: MoreHorizontal },
  ];

  return (
    <MobileShell navItems={navItems}>
      <Outlet />
    </MobileShell>
  );
}
