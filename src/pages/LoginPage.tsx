import React, { useState } from 'react';
import { Loader2, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { User } from '../types';

export function LoginPage() {
  const { t, apiFetch, setAuthSession, navigate } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{
        user: User;
        token: string;
        csrfToken: string;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAuthSession(res.user, res.token, res.csrfToken);
      navigate(res.user.role === 'admin' ? 'admin' : 'dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2942]">
          <LogIn className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>GramConnect</span>
        </div>
        <h1 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          {t.auth.loginTitle}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{t.auth.loginDesc}</p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700">
              {t.auth.email}
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-pass" className="block text-sm font-semibold text-slate-700">
              {t.auth.password.split(' (')[0]}
            </label>
            <input
              id="login-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173A5E] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{t.auth.loginSubmit}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {t.auth.noAccount}{' '}
          <button
            type="button"
            onClick={() => navigate('register')}
            className="font-semibold text-emerald-700 hover:text-emerald-800"
          >
            {t.auth.goToRegister}
          </button>
        </p>
      </div>
    </div>
  );
}
