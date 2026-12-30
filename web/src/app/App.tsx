import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './ThemeContext';
import { LanguageProvider } from './LanguageContext';
import { AuthProvider, useAuth } from './AuthContext';
import { ToastProvider } from '@/components/ui/ToastNotification';
import { LoginPage } from '@/features/auth/LoginPage';
import { UnauthorizedPage } from '@/features/auth/UnauthorizedPage';
import { EmployeeLayout } from '@/features/employee/EmployeeLayout';
import { EmployeeHomePage } from '@/features/employee/EmployeeHomePage';
import { EmployeeShiftsPage } from '@/features/employee/EmployeeShiftsPage';
import { EmployeeActionsPage } from '@/features/employee/EmployeeActionsPage';
import { EmployeeProfilePage } from '@/features/employee/EmployeeProfilePage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { ManagerLayout } from '@/features/manager/ManagerLayout';
import { ManagerSummaryPage } from '@/features/manager/ManagerSummaryPage';
import { ManagerStaffPage } from '@/features/manager/ManagerStaffPage';
import { ManagerShiftsPage } from '@/features/manager/ManagerShiftsPage';
import { ManagerApprovalsPage } from '@/features/manager/ManagerApprovalsPage';
import { ManagerMorePage } from '@/features/manager/ManagerMorePage';
import { OwnerLayout } from '@/features/owner/OwnerLayout';
import { OwnerOverviewPage } from '@/features/owner/OwnerOverviewPage';
import { OwnerStoresPage } from '@/features/owner/OwnerStoresPage';
import { OwnerStaffPage } from '@/features/owner/OwnerStaffPage';
import { OwnerReportsPage } from '@/features/owner/OwnerReportsPage';
import { OwnerMorePage } from '@/features/owner/OwnerMorePage';
import { AdminLayout } from '@/features/admin/AdminLayout';
import { AdminOverviewPage } from '@/features/admin/AdminOverviewPage';
import { AdminCompaniesPage } from '@/features/admin/AdminCompaniesPage';
import { AdminUsersPage } from '@/features/admin/AdminUsersPage';
import { AdminSettingsPage } from '@/features/admin/AdminSettingsPage';
import { MobileShell } from '@/layouts/MobileShell';
import { LoadingSkeleton } from '@/components/shared/FeedbackStates';
import type { UserRole } from '@/types/api';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 15_000,
    },
  },
});

function RoleHomeRedirect() {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <MobileShell>
        <div className="p-4">
          <LoadingSkeleton rows={3} />
        </div>
      </MobileShell>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  if (session.role === 'admin') return <Navigate to="/admin" replace />;
  if (session.role === 'owner') return <Navigate to="/owner" replace />;
  if (session.role === 'manager') return <Navigate to="/manager" replace />;
  return <Navigate to="/employee" replace />;
}

function RequireRole({
  allowed,
  children,
}: {
  allowed: UserRole[];
  children: React.ReactNode;
}) {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <MobileShell>
        <div className="p-4">
          <LoadingSkeleton rows={3} />
        </div>
      </MobileShell>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  if (!allowed.includes(session.role)) return <Navigate to="/unauthorized" replace />;
  return <>{children}</>;
}

function LoginGuard() {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <MobileShell>
        <div className="p-4">
          <LoadingSkeleton rows={3} />
        </div>
      </MobileShell>
    );
  }
  if (session) return <RoleHomeRedirect />;
  return <LoginPage />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<RoleHomeRedirect />} />
                  <Route path="/login" element={<LoginGuard />} />
                  <Route path="/unauthorized" element={<UnauthorizedPage />} />

                  <Route
                    path="/employee"
                    element={
                      <RequireRole allowed={['employee']}>
                        <EmployeeLayout />
                      </RequireRole>
                    }
                  >
                    <Route index element={<EmployeeHomePage />} />
                    <Route path="shifts" element={<EmployeeShiftsPage />} />
                    <Route path="actions" element={<EmployeeActionsPage />} />
                    <Route path="notifications" element={<NotificationsPage />} />
                    <Route path="profile" element={<EmployeeProfilePage />} />
                  </Route>

                  <Route
                    path="/manager"
                    element={
                      <RequireRole allowed={['manager']}>
                        <ManagerLayout />
                      </RequireRole>
                    }
                  >
                    <Route index element={<ManagerSummaryPage />} />
                    <Route path="staff" element={<ManagerStaffPage />} />
                    <Route path="shifts" element={<ManagerShiftsPage />} />
                    <Route path="approvals" element={<ManagerApprovalsPage />} />
                    <Route path="more" element={<ManagerMorePage />} />
                  </Route>

                  <Route
                    path="/owner"
                    element={
                      <RequireRole allowed={['owner']}>
                        <OwnerLayout />
                      </RequireRole>
                    }
                  >
                    <Route index element={<OwnerOverviewPage />} />
                    <Route path="stores" element={<OwnerStoresPage />} />
                    <Route path="staff" element={<OwnerStaffPage />} />
                    <Route path="reports" element={<OwnerReportsPage />} />
                    <Route path="more" element={<OwnerMorePage />} />
                  </Route>

                  <Route
                    path="/admin"
                    element={
                      <RequireRole allowed={['admin']}>
                        <AdminLayout />
                      </RequireRole>
                    }
                  >
                    <Route index element={<AdminOverviewPage />} />
                    <Route path="companies" element={<AdminCompaniesPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                  </Route>

                  <Route path="*" element={<RoleHomeRedirect />} />
                </Routes>
              </BrowserRouter>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
