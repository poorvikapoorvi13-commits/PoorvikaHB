import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { Scheme } from '../types';

export function SchemesPage() {
  const { lang, t, apiFetch } = useApp();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSchemes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (category !== 'All') params.set('category', category);
      const data = await apiFetch<{ schemes: Scheme[] }>(`/api/schemes?${params.toString()}`);
      setSchemes(data.schemes);
    } catch {
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  }, [apiFetch, q, category]);

  useEffect(() => {
    void loadSchemes();
  }, [loadSchemes]);

  const categories = [
    'All',
    'Skill Development',
    'Rural Employment',
    'Entrepreneurship',
    'Women Empowerment',
    'Agricultural Development',
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
          {t.schemes.pageTitle}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {t.schemes.pageDesc}
        </p>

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
              placeholder={t.schemes.searchPlaceholder}
              aria-label={t.schemes.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'All' ? t.schemes.allCategories : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : schemes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          {t.schemes.noResults}
        </div>
      ) : (
        <div className="space-y-6">
          {schemes.map((sc) => (
            <article
              key={sc.id}
              className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="text-xs font-semibold text-emerald-700">{sc.category}</div>
                  <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                    {pickText(lang, sc.name_en, sc.name_kn)}
                  </h2>
                </div>
                <a
                  href={sc.official_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#173A5E]"
                >
                  <span>{t.schemes.visitOfficial}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {t.schemes.purpose}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {pickText(lang, sc.purpose_en, sc.purpose_kn)}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {t.schemes.eligibility}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {pickText(lang, sc.eligibility_en, sc.eligibility_kn)}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {t.schemes.benefits}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {pickText(lang, sc.benefits_en, sc.benefits_kn)}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {t.schemes.procedure}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {pickText(lang, sc.procedure_en, sc.procedure_kn)}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
