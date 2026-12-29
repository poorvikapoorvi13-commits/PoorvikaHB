import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { translations } from '../i18n/translations';
import type { Language, PageRoute, User } from '../types';

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  t: (typeof translations)['en'] | (typeof translations)['kn'];
  route: PageRoute;
  navigate: (r: PageRoute, searchQuery?: string) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  user: User | null;
  authLoading: boolean;
  setAuthSession: (user: User | null, token?: string | null, csrf?: string | null) => void;
  logout: () => Promise<void>;
  apiFetch: <T = unknown>(url: string, options?: RequestInit) => Promise<T>;
  refreshAuth: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const ROUTE_TO_PATH: Record<PageRoute, string> = {
  home: '/',
  skills: '/skills',
  training: '/training',
  employment: '/employment',
  schemes: '/schemes',
  about: '/about',
  contact: '/contact',
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  admin: '/admin',
};

function pathToRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = (Object.entries(ROUTE_TO_PATH) as Array<[PageRoute, string]>).find(
    ([, p]) => p === clean
  );
  return match ? match[0] : 'home';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('gramconnect_lang');
      return saved === 'kn' ? 'kn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [route, setRoute] = useState<PageRoute>(() => pathToRoute(window.location.pathname));
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Tokens held strictly in React memory (never persisted in localStorage/sessionStorage)
  const bearerTokenRef = useRef<string | null>(null);
  const csrfTokenRef = useRef<string | null>(null);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    try {
      window.localStorage.setItem('gramconnect_lang', l);
    } catch {
      // ignore storage failure
    }
  }, []);

  const navigate = useCallback((nextRoute: PageRoute, searchQuery?: string) => {
    if (typeof searchQuery === 'string') {
      setGlobalSearchQuery(searchQuery);
    }
    setRoute(nextRoute);
    const targetPath = ROUTE_TO_PATH[nextRoute];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ route: nextRoute }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(pathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const ensureCsrfToken = useCallback(async (): Promise<string> => {
    if (csrfTokenRef.current) return csrfTokenRef.current;
    const res = await fetch('/api/csrf', { credentials: 'include' });
    const data = (await res.json()) as { csrfToken?: string };
    if (data.csrfToken) {
      csrfTokenRef.current = data.csrfToken;
    }
    return csrfTokenRef.current || '';
  }, []);

  const apiFetch = useCallback(
    async <T = unknown>(url: string, options: RequestInit = {}): Promise<T> => {
      const method = (options.method || 'GET').toUpperCase();
      const headers = new Headers(options.headers || {});
      if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
        headers.set('Content-Type', 'application/json');
      }
      if (bearerTokenRef.current) {
        headers.set('Authorization', `Bearer ${bearerTokenRef.current}`);
      }
      if (method !== 'GET' && method !== 'HEAD') {
        const csrf = await ensureCsrfToken();
        if (csrf) {
          headers.set('X-CSRF-Token', csrf);
        }
      }

      const res = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
      });

      const contentType = res.headers.get('content-type') || '';
      const payload = contentType.includes('application/json') ? await res.json() : null;

      if (!res.ok) {
        const msg =
          payload && typeof payload.error === 'string'
            ? payload.error
            : `Request failed with status ${res.status}`;
        throw new Error(msg);
      }

      return payload as T;
    },
    [ensureCsrfToken]
  );

  const setAuthSession = useCallback(
    (nextUser: User | null, token?: string | null, csrf?: string | null) => {
      setUser(nextUser);
      if (token !== undefined) {
        bearerTokenRef.current = token;
      }
      if (csrf !== undefined) {
        csrfTokenRef.current = csrf;
      }
    },
    []
  );

  const refreshAuth = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: User | null; csrfToken?: string }>('/api/auth/me');
      setUser(data.user);
      if (data.csrfToken) {
        csrfTokenRef.current = data.csrfToken;
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    try {
      const res = await apiFetch<{ csrfToken?: string }>('/api/auth/logout', { method: 'POST' });
      bearerTokenRef.current = null;
      csrfTokenRef.current = res.csrfToken || null;
    } catch {
      bearerTokenRef.current = null;
      csrfTokenRef.current = null;
    } finally {
      setUser(null);
      navigate('home');
    }
  }, [apiFetch, navigate]);

  const t = translations[lang];

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        route,
        navigate,
        globalSearchQuery,
        setGlobalSearchQuery,
        user,
        authLoading,
        setAuthSession,
        logout,
        apiFetch,
        refreshAuth,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
