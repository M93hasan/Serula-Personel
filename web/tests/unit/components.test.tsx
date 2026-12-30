import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/app/ThemeContext';
import { LanguageProvider } from '@/app/LanguageContext';
import { ToastProvider } from '@/components/ui/ToastNotification';
import { AuthProvider } from '@/app/AuthContext';
import { MobileShell } from '@/layouts/MobileShell';
import { StatusCard } from '@/components/shared/StatusCard';

function wrap(ui: React.ReactNode) {
  const qc = new QueryClient();
  return render(
    <QueryClientProvider client={qc}>
      <LanguageProvider>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <MemoryRouter>{ui}</MemoryRouter>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </LanguageProvider>
    </QueryClientProvider>,
  );
}

describe('UI Components', () => {
  it('renders MobileShell with centered phone constraint class', () => {
    wrap(
      <MobileShell>
        <div>İçerik</div>
      </MobileShell>,
    );
    const shell = screen.getByTestId('mobile-shell');
    expect(shell.className).toContain('sm:max-w-[430px]');
    expect(screen.getByText('İçerik')).toBeInTheDocument();
  });

  it('renders StatusCard with title and badge text', () => {
    render(
      <StatusCard title="Vardiya" badgeText="Çalışıyor" tone="success">
        <p>Detay</p>
      </StatusCard>,
    );
    expect(screen.getByText('Vardiya')).toBeInTheDocument();
    expect(screen.getByText('Çalışıyor')).toBeInTheDocument();
  });
});
