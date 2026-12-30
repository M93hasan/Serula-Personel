import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MobileShell } from '@/layouts/MobileShell';
import { ActionButton } from '@/components/ui/ActionButton';
import { useAuth } from '@/app/AuthContext';

export function UnauthorizedPage() {
  const navigate = useNavigate();
  const { session } = useAuth();

  const homePath =
    session?.role === 'owner'
      ? '/owner'
      : session?.role === 'manager'
        ? '/manager'
        : '/employee';

  return (
    <MobileShell>
      <div className="flex min-h-full flex-col items-center justify-center px-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--status-error-bg)] text-[var(--status-error)]">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-bold">Yetkisiz Erişim</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Bu sayfaya veya mağaza kaydına erişim yetkiniz bulunmamaktadır.
        </p>
        <ActionButton className="mt-6" onClick={() => navigate(homePath, { replace: true })}>
          Ana Sayfama Dön
        </ActionButton>
      </div>
    </MobileShell>
  );
}
