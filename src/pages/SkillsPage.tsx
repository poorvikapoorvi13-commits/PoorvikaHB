import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { SkillIllustration } from '../components/SkillIllustration';
import { SkillRecommender } from '../components/SkillRecommender';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { Skill } from '../types';

export function SkillsPage() {
  const { lang, t, apiFetch, globalSearchQuery, setGlobalSearchQuery, navigate } = useApp();
  const [query, setQuery] = useState(globalSearchQuery || '');
  const [level, setLevel] = useState('All');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);

  const loadSkills = useCallback(
    async (qVal: string, lvlVal: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (qVal.trim()) params.set('q', qVal.trim());
        if (lvlVal !== 'All') params.set('level', lvlVal);
        const data = await apiFetch<{ skills: Skill[] }>(`/api/skills?${params.toString()}`);
        setSkills(data.skills);
      } catch {
        setSkills([]);
      } finally {
        setLoading(false);
      }
    },
    [apiFetch]
  );

  useEffect(() => {
    void loadSkills(query, level);
    if (globalSearchQuery) {
      setGlobalSearchQuery('');
    }
  }, [loadSkills, query, level, globalSearchQuery, setGlobalSearchQuery]);

  const handleSelectBySlug = (slug: string) => {
    const found = skills.find((s) => s.slug === slug);
    if (found) setSelectedSkill(found);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
          {t.skills.pageTitle}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {t.skills.pageDesc}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.skills.searchPlaceholder}
              aria-label={t.skills.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {['All', 'Beginner', 'Beginner to Intermediate', 'Intermediate'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  level === lvl
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl === 'All' ? t.skills.allLevels : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : skills.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">{t.skills.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setLevel('All');
            }}
            className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            {t.employment.resetBtn}
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill) => {
            const gained = lang === 'kn' ? skill.skills_gained_kn : skill.skills_gained_en;
            return (
              <article
                key={skill.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
              >
                <SkillIllustration
                  imageKey={skill.image_key}
                  alt={pickText(lang, skill.name_en, skill.name_kn)}
                  className="h-44 w-full"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      <span className="font-semibold text-emerald-800">{skill.level}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{pickText(lang, skill.duration_en, skill.duration_kn)}</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                      {pickText(lang, skill.name_en, skill.name_kn)}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {pickText(lang, skill.description_en, skill.description_kn)}
                    </p>

                    <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">{t.skills.eligibility}: </span>
                      <span>{pickText(lang, skill.eligibility_en, skill.eligibility_kn)}</span>
                    </div>

                    <ul className="mt-3 space-y-1 text-xs text-slate-600">
                      {gained.slice(0, 3).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedSkill(skill)}
                    className="mt-5 w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 text-sm font-semibold text-[#0F2942] transition-colors hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    {t.skills.viewDetails}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Skill Recommendation Engine */}
      <SkillRecommender onSelectSkill={handleSelectBySlug} />

      {/* Skill Details Modal */}
      {selectedSkill && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
            <SkillIllustration
              imageKey={selectedSkill.image_key}
              alt={pickText(lang, selectedSkill.name_en, selectedSkill.name_kn)}
              className="h-48 w-full"
            />
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-emerald-700">
                    {selectedSkill.level} ·{' '}
                    {pickText(lang, selectedSkill.duration_en, selectedSkill.duration_kn)}
                  </div>
                  <h2
                    id="skill-modal-title"
                    className="mt-1 font-display text-2xl font-bold text-slate-900"
                  >
                    {pickText(lang, selectedSkill.name_en, selectedSkill.name_kn)}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  aria-label={t.skills.close}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                {pickText(lang, selectedSkill.description_en, selectedSkill.description_kn)}
              </p>

              <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-semibold text-slate-500">{t.skills.eligibility}</div>
                  <div className="mt-1 text-sm text-slate-900">
                    {pickText(lang, selectedSkill.eligibility_en, selectedSkill.eligibility_kn)}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">{t.skills.careerPaths}</div>
                  <div className="mt-1 text-sm text-slate-900">
                    {pickText(lang, selectedSkill.career_paths_en, selectedSkill.career_paths_kn)}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {t.skills.skillsGained}
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(lang === 'kn'
                    ? selectedSkill.skills_gained_kn
                    : selectedSkill.skills_gained_en
                  ).map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSkill(null);
                    navigate('training');
                  }}
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  {t.nav.training}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.skills.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
