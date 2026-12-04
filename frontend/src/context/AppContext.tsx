import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken } from '../api/client';
import { ENVIRONMENTS, FrontendEnvConfig, getStoredTargetEnv, setStoredTargetEnv } from '../environments';
import { AppEnvironment, CartResponse, EnvMetadata, User } from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
}

interface AppContextValue {
  user: User | null;
  token: string | null;
  authLoading: boolean;
  envMeta: EnvMetadata;
  targetEnv: AppEnvironment;
  setTargetEnv: (env: AppEnvironment) => void;
  activeEnvConfig: FrontendEnvConfig;
  allEnvConfigs: Record<AppEnvironment, FrontendEnvConfig>;
  refreshEnvConfigs: () => Promise<void>;
  flags: Record<string, boolean>;
  cartCount: number;
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], text: string) => void;
  showToast: (text: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  loginSession: (token: string, user: User, rememberMe: boolean) => Promise<void>;
  logoutSession: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshCartCount: () => Promise<void>;
  refreshConfig: () => Promise<void>;
  refreshAppConfig: () => Promise<void>;
}

const fallbackEnv = ((import.meta.env.VITE_APP_ENV as string) || 'DEV').toUpperCase() as AppEnvironment;

const DEFAULT_ENV_META: EnvMetadata = {
  env: ['DEV', 'QA', 'UAT'].includes(fallbackEnv) ? fallbackEnv : 'DEV',
  displayName: `${fallbackEnv} Environment`,
  badgeColor: fallbackEnv === 'QA' ? 'blue' : fallbackEnv === 'UAT' ? 'green' : 'orange',
  description: 'RBG technologies QA Automation Practice Platform',
  debugLogging: fallbackEnv === 'DEV',
  restrictedAdmin: fallbackEnv === 'UAT',
  sessionTimeoutMinutes: 60,
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [envMeta, setEnvMeta] = useState<EnvMetadata>(DEFAULT_ENV_META);
  const [targetEnv, setTargetEnvState] = useState<AppEnvironment>(() => getStoredTargetEnv(DEFAULT_ENV_META.env));
  const [allEnvConfigs, setAllEnvConfigs] = useState<Record<AppEnvironment, FrontendEnvConfig>>(ENVIRONMENTS);
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [cartCount, setCartCount] = useState<number>(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, text }]);
      setTimeout(() => removeToast(id), 4500);
    },
    [removeToast]
  );

  const refreshConfig = useCallback(async () => {
    try {
      const data = await apiRequest<{ environment: EnvMetadata; flags: Record<string, boolean> }>('/app-config', {
        skipAuthRedirect: true,
      });
      if (data.environment) setEnvMeta(data.environment);
      if (data.flags) setFlags(data.flags);
    } catch {
      // keep fallback config if server momentarily unavailable
    }
  }, []);

  const refreshCartCount = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setCartCount(0);
      return;
    }
    try {
      const data = await apiRequest<CartResponse>('/cart', { skipAuthRedirect: true });
      const count = data.items.reduce((sum, i) => sum + Number(i.quantity), 0);
      setCartCount(count);
    } catch {
      setCartCount(0);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setToken(null);
      setAuthLoading(false);
      return;
    }
    try {
      const data = await apiRequest<{ user: User }>('/auth/me', { skipAuthRedirect: true });
      setUser(data.user);
      setToken(activeToken);
      await refreshCartCount();
    } catch {
      localStorage.removeItem('ts_token');
      sessionStorage.removeItem('ts_token');
      setUser(null);
      setToken(null);
      setCartCount(0);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshCartCount]);

  const refreshEnvConfigs = useCallback(async () => {
    try {
      const data = await apiRequest<{ environments: Record<AppEnvironment, FrontendEnvConfig> }>('/playground/environments', {
        skipAuthRedirect: true,
      });
      if (data.environments) {
        setAllEnvConfigs((prev) => ({
          DEV: { ...prev.DEV, ...data.environments.DEV },
          QA: { ...prev.QA, ...data.environments.QA },
          UAT: { ...prev.UAT, ...data.environments.UAT },
        }));
      }
    } catch {
      // keep static fallback configs
    }
  }, []);

  const setTargetEnv = useCallback(
    (nextEnv: AppEnvironment) => {
      setStoredTargetEnv(nextEnv);
      setTargetEnvState(nextEnv);
      addToast('info', `Switched target playground environment to ${nextEnv}`);
      void refreshEnvConfigs();
    },
    [addToast, refreshEnvConfigs]
  );

  useEffect(() => {
    refreshConfig();
    refreshEnvConfigs();
    refreshUser();
  }, [refreshConfig, refreshEnvConfigs, refreshUser]);

  useEffect(() => {
    const onUnauthorized = () => {
      localStorage.removeItem('ts_token');
      sessionStorage.removeItem('ts_token');
      setUser(null);
      setToken(null);
      setCartCount(0);
      addToast('warning', 'Your session has expired. Please log in again.');
    };
    window.addEventListener('testsphere:unauthorized', onUnauthorized);
    return () => window.removeEventListener('testsphere:unauthorized', onUnauthorized);
  }, [addToast]);

  const loginSession = useCallback(
    async (newToken: string, newUser: User, rememberMe: boolean) => {
      localStorage.removeItem('ts_token');
      sessionStorage.removeItem('ts_token');
      if (rememberMe) {
        localStorage.setItem('ts_token', newToken);
      } else {
        sessionStorage.setItem('ts_token', newToken);
      }
      setToken(newToken);
      setUser(newUser);
      await refreshCartCount();
    },
    [refreshCartCount]
  );

  const logoutSession = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await apiRequest('/auth/logout', { method: 'POST', skipAuthRedirect: true });
      }
    } catch {
      // proceed with client logout
    } finally {
      localStorage.removeItem('ts_token');
      sessionStorage.removeItem('ts_token');
      setUser(null);
      setToken(null);
      setCartCount(0);
      addToast('info', 'Signed out successfully.');
    }
  }, [addToast]);

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        authLoading,
        envMeta,
        targetEnv,
        setTargetEnv,
        activeEnvConfig: allEnvConfigs[targetEnv] || ENVIRONMENTS[targetEnv],
        allEnvConfigs,
        refreshEnvConfigs,
        flags,
        cartCount,
        toasts,
        addToast,
        showToast: (text: string, type: ToastMessage['type'] = 'info') => addToast(type, text),
        removeToast,
        loginSession,
        logoutSession,
        refreshUser,
        refreshCartCount,
        refreshConfig,
        refreshAppConfig: refreshConfig,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
