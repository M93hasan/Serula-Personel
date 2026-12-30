import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { liveApiClient } from '@/services/apiClient';
import { demoStore } from '@/services/demoStore';
import {
  isDemoModeAvailable,
  isUsingDemoMode,
  serulaService,
  setUsingDemoMode,
} from '@/services/serulaService';
import type { SessionResponse, UserRole } from '@/types/api';

interface AuthContextValue {
  session: SessionResponse | null;
  loading: boolean;
  sessionExpired: boolean;
  isDemo: boolean;
  loginDemo: (username: string, password: string) => Promise<SessionResponse>;
  loginLive: (username: string, password: string) => Promise<SessionResponse>;
  switchDemoRole: (role: UserRole, company?: string) => Promise<void>;
  refreshLiveSession: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      try {
        if (isUsingDemoMode()) {
          const s = demoStore.getSession();
          if (!cancelled) setSession(s);
        } else {
          const s = await serulaService.getSession();
          if (!cancelled) setSession(s);
        }
      } catch {
        if (!cancelled) {
          setSession(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const loginDemo = async (username: string, password: string): Promise<SessionResponse> => {
    if (!isDemoModeAvailable()) {
      throw new Error('Demo modu bu ortamda kapalıdır.');
    }
    queryClient.clear();
    setUsingDemoMode(true);
    const s = demoStore.login(username, password);
    setSessionExpired(false);
    setSession(s);
    return s;
  };

  const loginLive = async (username: string, password: string): Promise<SessionResponse> => {
    queryClient.clear();
    setUsingDemoMode(false);
    const s = await liveApiClient.login(username, password);
    setSessionExpired(false);
    setSession(s);
    return s;
  };

  const switchDemoRole = async (role: UserRole, company = 'cmp_dahab_demo'): Promise<void> => {
    if (!isDemoModeAvailable()) return;
    queryClient.clear();
    setUsingDemoMode(true);
    const s = demoStore.switchDemoRole(role, company);
    setSessionExpired(false);
    setSession(s);
  };

  const refreshLiveSession = async (): Promise<void> => {
    queryClient.clear();
    setUsingDemoMode(false);
    const s = await serulaService.getSession();
    setSessionExpired(false);
    setSession(s);
  };

  const logout = () => {
    if (!isUsingDemoMode()) {
      void liveApiClient.logout().catch(() => undefined);
    }
    demoStore.logout();
    setUsingDemoMode(false);
    queryClient.clear();
    setSession(null);
    setSessionExpired(false);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        sessionExpired,
        isDemo: isUsingDemoMode(),
        loginDemo,
        loginLive,
        switchDemoRole,
        refreshLiveSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
