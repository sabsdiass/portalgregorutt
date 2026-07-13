import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { loginRequest, meRequest } from '../api/client';
import { AuthUser } from './auth.types';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const tokenKey = 'tgf.accessToken';
const userKey = 'tgf.user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(tokenKey));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem(userKey);
    return stored ? (JSON.parse(stored) as AuthUser) : null;
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    meRequest(token)
      .then(({ user: currentUser }) => {
        setUser(currentUser);
        localStorage.setItem(userKey, JSON.stringify(currentUser));
      })
      .catch(() => {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      async login(email, password) {
        const response = await loginRequest(email, password);
        localStorage.setItem(tokenKey, response.accessToken);
        localStorage.setItem(userKey, JSON.stringify(response.user));
        setToken(response.accessToken);
        setUser(response.user);
        return response.user;
      },
      logout() {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
        setToken(null);
        setUser(null);
      },
    }),
    [loading, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
