import React, { useCallback, useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Info, MapPin, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { Job } from '../types';

export function EmploymentPage() {
  const { lang, t, apiFetch, user, navigate, globalSearchQuery, setGlobalSearchQuery } = useApp();
  const [q, setQ] = useState(globalSearchQuery || '');
  const [location, setLocation] = useState('');
  const [qualification, setQualification] = useState('');
  const [category, setCategory] = useState('All');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [feedbackBanner, setFeedbackBanner] = useState('');

  const fetchJobs = useCallback(
    async (kw: string, loc: string, qual: string, cat: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (kw.trim()) params.set('q', kw.trim());
        if (loc.trim()) params.set('location', loc.trim());
        if (qual.trim()) params.set('qualification', qual.trim());
        if (cat !== 'All') params.set('category', cat);
        const data = await apiFetch<{ jobs: Job[] }>(`/api/jobs?${params.toString()}`);
        setJobs(data.jobs);
      } catch {
        setJobs([]);
      } finally {
        setLoading(false);
      }
    },
    [apiFetch]
  );

  const fetchSaved = useCallback(async () => {
    if (!user) {
      setSavedIds(new Set());
      return;
    }
    try {
      const res = await apiFetch<{ savedJobs: Job[] }>('/api/user/saved-jobs');
      setSavedIds(new Set(res.savedJobs.map((j) => j.id)));
    } catch {
      setSavedIds(new Set());
    }
  }, [apiFetch, user]);

  useEffect(() => {
    void fetchJobs(q, location, qualification, category);
    if (globalSearchQuery) {
      setGlobalSearchQuery('');
    }
  }, [fetchJobs, q, location, qualification, category, globalSearchQuery, setGlobalSearchQuery]);

  useEffect(() => {
    void fetchSaved();
  }, [fetchSaved]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchJobs(q, location, qualification, category);
  };

  const handleReset = () => {
    setQ('');
    setLocation('');
    setQualification('');
    setCategory('All');
  };

  const toggleSave = async (jobId: number) => {
    if (!user) {
      navigate('login');
      return;
    }
    setFeedbackBanner('');
    try {
      if (savedIds.has(jobId)) {
        await apiFetch(`/api/user/saved-jobs/${jobId}`, { method: 'DELETE' });
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(jobId);
          return next;
        });
        setFeedbackBanner(
          lang === 'kn' ? 'ಉಳಿಸಿದ ಉದ್ಯೋಗಗಳಿಂದ ತೆಗೆದುಹಾಕಲಾಗಿದೆ.' : 'Removed from your saved jobs.'
        );
      } else {
        await apiFetch('/api/user/saved-jobs', {
          method: 'POST',
          body: JSON.stringify({ jobId }),
        });
        setSavedIds((prev) => new Set(prev).add(jobId));
        setFeedbackBanner(
          lang === 'kn' ? 'ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.' : 'Saved to your dashboard.'
        );
      }
    } catch (err) {
      setFeedbackBanner(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const trackTabs = [
    'All',
    'Government Jobs',
    'Private Jobs',
    'Local Employment',
    'Self Employment',
  ] as const;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
          {t.employment.pageTitle}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {t.employment.pageDesc}
        </p>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm text-[#0F2942]">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" aria-hidden="true" />
          <p>{t.employment.transparencyNote}</p>
        </div>

        {/* Four Employment Category Tabs */}
        <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5">
          {trackTabs.map((tab) => {
            const label =
              tab === 'All'
                ? t.employment.allTracks
                : t.employment.tracks[tab as keyof typeof t.employment.tracks];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  category === tab
                    ? 'bg-white text-[#0F2942] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Smart Backend Job Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label htmlFor="job-kw" className="block text-xs font-semibold text-slate-600">
              {t.employment.keywordLabel}
            </label>
            <input
              id="job-kw"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.employment.keywordPlaceholder}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="job-loc" className="block text-xs font-semibold text-slate-600">
              {t.employment.locationLabel}
            </label>
            <input
              id="job-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t.employment.locationPlaceholder}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="job-qual" className="block text-xs font-semibold text-slate-600">
              {t.employment.qualificationLabel}
            </label>
            <input
              id="job-qual"
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder={t.employment.qualificationPlaceholder}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{t.employment.searchBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.employment.resetBtn}
            </button>
          </div>
        </form>
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          {feedbackBanner}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">{t.employment.noResults}</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173A5E]"
          >
            {t.employment.resetBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {jobs.map((job) => {
            const isSaved = savedIds.has(job.id);
            return (
              <article
                key={job.id}
                className="rounded-xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-sm"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#0F2942]">
                        {t.employment.tracks[job.category as keyof typeof t.employment.tracks] ||
                          job.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={job.is_sample ? 'font-semibold text-amber-700' : 'font-semibold text-emerald-700'}>
                        {job.is_sample
                          ? lang === 'kn'
                            ? 'ಮಾದರಿ ಪಟ್ಟಿ (ಪ್ರದರ್ಶನ)'
                            : 'Sample Local Listing'
                          : lang === 'kn'
                            ? 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ/ರಾಷ್ಟ್ರೀಯ ಪೋರ್ಟಲ್'
                            : 'Official Portal Pathway'}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {pickText(lang, job.title_en, job.title_kn)}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span>
                        <strong className="font-semibold text-slate-800">{t.employment.employer}:</strong>{' '}
                        {pickText(lang, job.employer_en, job.employer_kn)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>{pickText(lang, job.location_en, job.location_kn)}</span>
                      </span>
                    </div>

                    <div className="grid gap-3 pt-2 text-sm sm:grid-cols-3">
                      <div>
                        <div className="text-xs font-semibold text-slate-500">
                          {t.employment.qualification}
                        </div>
                        <div className="mt-0.5 text-slate-800">
                          {pickText(lang, job.qualification_en, job.qualification_kn)}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-500">
                          {t.employment.eligibility}
                        </div>
                        <div className="mt-0.5 text-slate-800">
                          {pickText(lang, job.eligibility_en, job.eligibility_kn)}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-500">
                          {t.employment.deadline}
                        </div>
                        <div className="mt-0.5 text-slate-800 tabular-nums">
                          {job.is_deadline_verified && job.deadline
                            ? job.deadline
                            : t.employment.noDeadline}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 text-sm text-slate-700">
                      <span className="font-semibold text-slate-900">{t.employment.instructions}: </span>
                      <span>{pickText(lang, job.instructions_en, job.instructions_kn)}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3 lg:flex-col lg:items-stretch">
                    <a
                      href={job.official_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                    >
                      <span>{t.employment.applyBtn}</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => void toggleSave(job.id)}
                      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                        isSaved
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                          : 'border-slate-300 bg-white text-[#0F2942] hover:bg-slate-50'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {!user
                          ? t.employment.loginToSave
                          : isSaved
                            ? t.employment.saved
                            : t.employment.saveJob}
                      </span>
                    </button>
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
