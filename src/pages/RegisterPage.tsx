import React, { useState } from 'react';
import { Loader2, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { User } from '../types';

export function RegisterPage() {
  const { lang, t, apiFetch, setAuthSession, navigate } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [village, setVillage] = useState('Madalu');
  const [userCategory, setUserCategory] = useState('Student');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError(
        lang === 'kn'
          ? 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು.'
          : 'Password must be at least 8 characters long.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setError(
        lang === 'kn'
          ? 'ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ದೃಢೀಕರಣ ಪಾಸ್‌ವರ್ಡ್ ಒಂದೇ ಆಗಿರಬೇಕು.'
          : 'Password and confirm password must match.'
      );
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{
        user: User;
        token: string;
        csrfToken: string;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          full_name: fullName,
          email,
          mobile,
          village,
          user_category: userCategory,
          password,
          confirm_password: confirmPassword,
        }),
      });
      setAuthSession(res.user, res.token, res.csrfToken);
      navigate('dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const categoryKeys = Object.keys(t.auth.categories) as Array<keyof typeof t.auth.categories>;

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>GramConnect</span>
        </div>
        <h1 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          {t.auth.registerTitle}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{t.auth.registerDesc}</p>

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
            <label htmlFor="reg-name" className="block text-sm font-semibold text-slate-700">
              {t.auth.fullName}
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-email" className="block text-sm font-semibold text-slate-700">
                {t.auth.email}
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-mobile" className="block text-sm font-semibold text-slate-700">
                {t.auth.mobile}
              </label>
              <input
                id="reg-mobile"
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="98XXXXXXXX"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-village" className="block text-sm font-semibold text-slate-700">
                {t.auth.village}
              </label>
              <input
                id="reg-village"
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-cat" className="block text-sm font-semibold text-slate-700">
                {t.auth.userCategory}
              </label>
              <select
                id="reg-cat"
                value={userCategory}
                onChange={(e) => setUserCategory(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              >
                {categoryKeys.map((key) => (
                  <option key={key} value={key}>
                    {t.auth.categories[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-pass" className="block text-sm font-semibold text-slate-700">
                {t.auth.password}
              </label>
              <input
                id="reg-pass"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-sm font-semibold text-slate-700">
                {t.auth.confirmPassword}
              </label>
              <input
                id="reg-confirm"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{t.auth.registerSubmit}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {t.auth.alreadyAccount}{' '}
          <button
            type="button"
            onClick={() => navigate('login')}
            className="font-semibold text-[#0F2942] hover:text-emerald-700"
          >
            {t.auth.goToLogin}
          </button>
        </p>
      </div>
    </div>
  );
}
