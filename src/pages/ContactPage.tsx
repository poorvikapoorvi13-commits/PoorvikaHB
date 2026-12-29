import React, { useState } from 'react';
import { CheckCircle2, Loader2, MapPin, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ContactPage() {
  const { lang, t, apiFetch, user } = useApp();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [contact, setContact] = useState(user?.email || user?.mobile || '');
  const [village, setVillage] = useState(user?.village || 'Madalu');
  const [category, setCategory] = useState<string>(t.contact.categories[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({
          full_name: fullName,
          contact,
          village,
          category,
          message,
        }),
      });
      setSuccess(
        lang === 'kn'
          ? 'ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ.'
          : res.message
      );
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
          {t.contact.pageTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {t.contact.pageDesc}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'kn' ? 'ಸಮುದಾಯ ವ್ಯಾಪ್ತಿ' : 'Target Service Area'}</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              Madalu Village, Arsikere Taluk
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Hassan District, Karnataka, India — PIN 573117
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2942]">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'kn' ? 'ಪ್ರತಿಕ್ರಿಯೆ ಟ್ರ್ಯಾಕಿಂಗ್' : 'Track Your Submissions'}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {lang === 'kn'
                ? 'ಲಾಗಿನ್ ಆದ ಬಳಕೆದಾರರು ತಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಸಲ್ಲಿಸಿದ ಪ್ರತಿಕ್ರಿಯೆಗಳ ಸ್ಥಿತಿಯನ್ನು ನೋಡಬಹುದು.'
                : 'Signed-in residents can review all submitted feedback and administrator responses directly inside their User Dashboard.'}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7"
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          <div>
            <label htmlFor="fb-name" className="block text-sm font-semibold text-slate-700">
              {t.contact.fullName}
            </label>
            <input
              id="fb-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fb-contact" className="block text-sm font-semibold text-slate-700">
                {t.contact.contactField}
              </label>
              <input
                id="fb-contact"
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="email@example.com or 98XXXXXXXX"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="fb-village" className="block text-sm font-semibold text-slate-700">
                {t.contact.village}
              </label>
              <input
                id="fb-village"
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="fb-cat" className="block text-sm font-semibold text-slate-700">
              {t.contact.category}
            </label>
            <select
              id="fb-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {t.contact.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="fb-msg" className="block text-sm font-semibold text-slate-700">
              {t.contact.message}
            </label>
            <textarea
              id="fb-msg"
              rows={4}
              required
              minLength={10}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{t.contact.submitBtn}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
