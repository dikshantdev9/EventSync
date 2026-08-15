import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState } from
'react';
import type { PublicUser, Role } from '../types';
import { api, ApiError, getToken } from '../api/client';

interface AuthContextValue {
  user: PublicUser | null;
  /** True while the stored token is being exchanged for a profile. */
  initialising: boolean;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    role: Role;
    collegeId: string | null;
  }) => Promise<PublicUser>;
  logout: () => void;
  /** Bumped after any mutation so dependent views (e.g. the bell) refetch. */
  dataVersion: number;
  refreshData: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: {children: React.ReactNode;}) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [initialising, setInitialising] = useState(true);
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      if (!getToken()) {
        setInitialising(false);
        return;
      }
      try {
        const profile = await api.auth.me();
        if (active) setUser(profile);
      } catch (error) {
        if (!(error instanceof ApiError)) throw error;
      } finally {
        if (active) setInitialising(false);
      }
    };
    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user: profile } = await api.auth.login(email, password);
    setUser(profile);
    setDataVersion((v) => v + 1);
    return profile;
  }, []);

  const register = useCallback<AuthContextValue['register']>(async (payload) => {
    const { user: profile } = await api.auth.register(payload);
    setUser(profile);
    setDataVersion((v) => v + 1);
    return profile;
  }, []);

  const logout = useCallback(() => {
    api.auth.logout();
    setUser(null);
  }, []);

  const refreshData = useCallback(() => setDataVersion((v) => v + 1), []);

  const value = useMemo(
    () => ({ user, initialising, login, register, logout, dataVersion, refreshData }),
    [user, initialising, login, register, logout, dataVersion, refreshData]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}