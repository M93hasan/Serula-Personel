import { Outlet } from 'react-router-dom';
import { Home, Calendar, ClipboardList, Bell, User } from 'lucide-react';
import { MobileShell } from '@/layouts/MobileShell';
import type { NavTabItem } from '@/components/navigation/BottomNavigation';
import { useLanguage } from '@/app/LanguageContext';
import { demoStore } from '@/services/demoStore';
import { isUsingDemoMode } from '@/services/serulaService';

export function EmployeeLayout() {
  const { t } = useLanguage();
  const unreadCount = isUsingDemoMode()
    ? demoStore.getNotifications().filter((n) => !n.read).length
    : 0;

  const navItems: NavTabItem[] = [
    { to: '/employee', label: t.nav.employee.home, icon: Home, end: true },
    { to: '/employee/shifts', label: t.nav.employee.shifts, icon: Calendar },
    { to: '/employee/actions', label: t.nav.employee.actions, icon: ClipboardList },
    { to: '/employee/notifications', label: t.nav.employee.notifications, icon: Bell, badge: unreadCount },
    { to: '/employee/profile', label: t.nav.employee.profile, icon: User },
  ];

  return (
    <MobileShell navItems={navItems}>
      <Outlet />
    </MobileShell>
  );
}
