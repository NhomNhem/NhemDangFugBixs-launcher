import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { STORE_KEYS } from '../lib/constants';
import { getStoreValue, setStoreValue, deleteStoreValue } from '../lib/tauriStore';
import type { AuthResponse, SessionState, User } from '../types/user';

interface AuthContextValue {
  session: SessionState;
  login: (username: string, password: string, rememberMe: boolean) => Promise<void>;
  logout: () => Promise<void>;
  validateSession: () => Promise<void>;
}

const initialSession: SessionState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true, // true on startup while we validate stored session
  error: null,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState>(initialSession);

  const login = async (username: string, password: string, rememberMe: boolean): Promise<void> => {
    setSession((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await invoke<AuthResponse>('auth_login', { username, password });
      await setStoreValue(STORE_KEYS.SESSION_TOKEN, response.token);
      if (rememberMe) {
        await setStoreValue(STORE_KEYS.REMEMBERED_USER, username);
      }
      setSession({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message = String(err).toLowerCase().includes('authentication') ? 'authentication' : 'network';
      setSession((prev) => ({ ...prev, isLoading: false, error: message }));
    }
  };

  const logout = async (): Promise<void> => {
    await deleteStoreValue(STORE_KEYS.SESSION_TOKEN);
    setSession(initialSession);
  };

  const validateSession = async (): Promise<void> => {
    try {
      const token = await getStoreValue<string>(STORE_KEYS.SESSION_TOKEN);
      if (!token) {
        setSession({ ...initialSession, isLoading: false });
        return;
      }
      try {
        const result = await invoke<{ valid: boolean; user?: User }>('auth_validate_token', { token });
        setSession({
          user: result.user ?? null,
          token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } catch {
        await deleteStoreValue(STORE_KEYS.SESSION_TOKEN);
        setSession({ ...initialSession, isLoading: false });
      }
    } catch {
      // Store not available yet (e.g. during dev without Tauri), just show login
      setSession({ ...initialSession, isLoading: false });
    }
  };

  useEffect(() => {
    validateSession();
  }, []);

  return (
    <AuthContext.Provider value={{ session, login, logout, validateSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}
