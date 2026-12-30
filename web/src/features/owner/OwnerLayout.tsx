import { Outlet } from 'react-router-dom';
import { LayoutGrid, Store, Users, BarChart3, MoreHorizontal } from 'lucide-react';
import { MobileShell } from '@/layouts/MobileShell';
import type { NavTabItem } from '@/components/navigation/BottomNavigation';
import { tr } from '@/locales/tr';

export function OwnerLayout() {
  const navItems: NavTabItem[] = [
    { to: '/owner', label: tr.nav.owner.overview, icon: LayoutGrid, end: true },
    { to: '/owner/stores', label: tr.nav.owner.stores, icon: Store },
    { to: '/owner/staff', label: tr.nav.owner.staff, icon: Users },
    { to: '/owner/reports', label: tr.nav.owner.reports, icon: BarChart3 },
    { to: '/owner/more', label: tr.nav.owner.more, icon: MoreHorizontal },
  ];

  return (
    <MobileShell navItems={navItems}>
      <Outlet />
    </MobileShell>
  );
}
