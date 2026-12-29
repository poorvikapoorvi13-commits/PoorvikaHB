import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, MapPin, Phone, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { TrainingCentre } from '../types';

export function TrainingPage() {
  const { lang, t, apiFetch } = useApp();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [centres, setCentres] = useState<TrainingCentre[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCentres = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (category !== 'All') params.set('category', category);
      const data = await apiFetch<{ trainingCentres: TrainingCentre[] }>(
        `/api/training?${params.toString()}`
      );
      setCentres(data.trainingCentres);
    } catch {
      setCentres([]);
    } finally {
      setLoading(false);
    }
  }, [apiFetch, q, category]);

  useEffect(() => {
    void loadCentres();
  }, [loadCentres]);

  const categories = [
    'All',
    'Computer Basics',
    'Tailoring and Fashion Designing',
    'Agriculture and Modern Farming',
    'Computer Programming',
    'Entrepreneurship',
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
          {t.training.pageTitle}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {t.training.pageDesc}
        </p>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <p>{t.training.transparencyNote}</p>
        </div>

        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.training.searchPlaceholder}
              aria-label={t.training.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label={t.training.allCategories}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 focus:border-emerald-700 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? t.training.allCategories : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : centres.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">{t.training.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQ('');
              setCategory('All');
            }}
            className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
          >
            {t.employment.resetBtn}
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {centres.map((c) => {
            const isVerified = c.verification_status === 'Verified Official Hub';
            return (
              <article
                key={c.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F2942]">{c.category}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isVerified ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {isVerified ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{c.verification_status}</span>
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
                    {pickText(lang, c.name_en, c.name_kn)}
                  </h2>

                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">{t.training.courses}</dt>
                      <dd className="mt-0.5 text-slate-800">
                        {pickText(lang, c.courses_en, c.courses_kn)}
                      </dd>
                    </div>
                    <div className="flex items-start gap-2 text-slate-700">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      <span>{pickText(lang, c.location_en, c.location_kn)}</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-700">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      <span className="font-mono text-xs">{c.contact_info}</span>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-xs">
                  <div>
                    <div className="font-semibold text-slate-500">{t.training.duration}</div>
                    <div className="mt-0.5 text-slate-800">
                      {pickText(lang, c.duration_en, c.duration_kn)}
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-500">{t.training.fees}</div>
                    <div className="mt-0.5 text-slate-800">{pickText(lang, c.fees_en, c.fees_kn)}</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-500">{t.training.eligibility}</div>
                    <div className="mt-0.5 text-slate-800">
                      {pickText(lang, c.eligibility_en, c.eligibility_kn)}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
