import { Outlet } from 'react-router-dom';
import { ShieldCheck, Building2, Users, Settings } from 'lucide-react';
import { MobileShell } from '@/layouts/MobileShell';
import type { NavTabItem } from '@/components/navigation/BottomNavigation';
import { useLanguage } from '@/app/LanguageContext';

export function AdminLayout() {
  const { t } = useLanguage();

  const navItems: NavTabItem[] = [
    { to: '/admin', label: t.nav.admin.overview, icon: ShieldCheck, end: true },
    { to: '/admin/companies', label: t.nav.admin.companies, icon: Building2 },
    { to: '/admin/users', label: t.nav.admin.users, icon: Users },
    { to: '/admin/settings', label: t.nav.admin.settings, icon: Settings },
  ];

  return (
    <MobileShell navItems={navItems}>
      <Outlet />
    </MobileShell>
  );
}
