import {
    createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
  } from 'react';
  import { api } from '@/api/client';
  import { tokenStorage } from '@/lib/token';
  import type { RegisterInput, User } from '@/types';
  
  interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (input: RegisterInput) => Promise<void>;
    logout: () => Promise<void>;
  }
  
  const AuthContext = createContext<AuthContextValue | null>(null);
  
  interface AuthResponse {
    user: User;
    accessToken: string;
  }
  
  export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    // On ne "charge" que s'il existe un token à vérifier
    const [loading, setLoading] = useState<boolean>(() => tokenStorage.get() !== null);
  
    // Au démarrage : si un token existe, on récupère le profil
    useEffect(() => {
      if (!tokenStorage.get()) return;
      api
        .get<User>('/users/me')
        .then((res) => setUser(res.data))
        .catch(() => tokenStorage.clear())
        .finally(() => setLoading(false));
    }, []);
  
    const login = useCallback(async (email: string, password: string) => {
      const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
      tokenStorage.set(data.accessToken);
      setUser(data.user);
    }, []);
  
    const register = useCallback(async (input: RegisterInput) => {
      const { data } = await api.post<AuthResponse>('/auth/register', input);
      tokenStorage.set(data.accessToken);
      setUser(data.user);
    }, []);
  
    const logout = useCallback(async () => {
      try {
        await api.post('/auth/logout');
      } catch {
        // même si l'appel échoue, on déconnecte côté client
      }
      tokenStorage.clear();
      setUser(null);
    }, []);
  
    const value = useMemo(
      () => ({ user, loading, login, register, logout }),
      [user, loading, login, register, logout],
    );
  
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
  }
  
  // eslint-disable-next-line react-refresh/only-export-components
  export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
    return ctx;
  }