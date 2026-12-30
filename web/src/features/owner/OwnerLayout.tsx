import { Outlet } from 'react-router-dom';
import { LayoutGrid, Store, Users, BarChart3, MoreHorizontal } from 'lucide-react';
import { MobileShell } from '@/layouts/MobileShell';
import type { NavTabItem } from '@/components/navigation/BottomNavigation';
import { useLanguage } from '@/app/LanguageContext';

export function OwnerLayout() {
  const { t } = useLanguage();
  const navItems: NavTabItem[] = [
    { to: '/owner', label: t.nav.owner.overview, icon: LayoutGrid, end: true },
    { to: '/owner/stores', label: t.nav.owner.stores, icon: Store },
    { to: '/owner/staff', label: t.nav.owner.staff, icon: Users },
    { to: '/owner/reports', label: t.nav.owner.reports, icon: BarChart3 },
    { to: '/owner/more', label: t.nav.owner.more, icon: MoreHorizontal },
  ];

  return (
    <MobileShell navItems={navItems}>
      <Outlet />
    </MobileShell>
  );
}
