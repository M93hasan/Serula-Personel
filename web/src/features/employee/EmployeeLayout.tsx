import { Outlet } from 'react-router-dom';
import { Home, Calendar, ClipboardList, Bell, User } from 'lucide-react';
import { MobileShell } from '@/layouts/MobileShell';
import type { NavTabItem } from '@/components/navigation/BottomNavigation';
import { tr } from '@/locales/tr';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';

export function EmployeeLayout() {
  const unreadCount = isUsingDemoMode()
    ? demoStore.getNotifications().filter((n) => !n.read).length
    : 0;

  const navItems: NavTabItem[] = [
    { to: '/employee', label: tr.nav.employee.home, icon: Home, end: true },
    { to: '/employee/shifts', label: tr.nav.employee.shifts, icon: Calendar },
    { to: '/employee/actions', label: tr.nav.employee.actions, icon: ClipboardList },
    { to: '/employee/notifications', label: tr.nav.employee.notifications, icon: Bell, badge: unreadCount },
    { to: '/employee/profile', label: tr.nav.employee.profile, icon: User },
  ];

  return (
    <MobileShell navItems={navItems}>
      <Outlet />
    </MobileShell>
  );
}
