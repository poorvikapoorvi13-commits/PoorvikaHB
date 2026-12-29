import React, { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  Compass,
  ExternalLink,
  GraduationCap,
  Loader2,
  LogOut,
  MessageSquare,
  Search,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { SkillRecommender } from '../components/SkillRecommender';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { FeedbackItem, Job, User } from '../types';

type DashboardTab = 'overview' | 'profile' | 'saved' | 'recommend' | 'feedback';

export function DashboardPage() {
  const { lang, t, user, authLoading, apiFetch, setAuthSession, logout, navigate } = useApp();
  const [tab, setTab] = useState<DashboardTab>('overview');
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [myFeedback, setMyFeedback] = useState<FeedbackItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [village, setVillage] = useState('');
  const [userCategory, setUserCategory] = useState('Student');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setMobile(user.mobile);
      setVillage(user.village);
      setUserCategory(user.user_category);
    }
  }, [user]);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [jobsRes, fbRes] = await Promise.all([
        apiFetch<{ savedJobs: Job[] }>('/api/user/saved-jobs'),
        apiFetch<{ feedback: FeedbackItem[] }>('/api/user/feedback'),
      ]);
      setSavedJobs(jobsRes.savedJobs);
      setMyFeedback(fbRes.feedback);
    } catch {
      // handled gracefully
    } finally {
      setLoadingData(false);
    }
  }, [apiFetch, user]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-600">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {lang === 'kn' ? 'ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಆಗಿ' : 'Sign In Required'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {lang === 'kn'
              ? 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಪ್ರವೇಶಿಸಲು ಲಾಗಿನ್ ಆಗಿ.'
              : 'Please log in to access your personal GramConnect dashboard.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('login')}
            className="mt-5 rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173A5E]"
          >
            {t.nav.login}
          </button>
        </div>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr('');
    setProfileMsg('');
    setSavingProfile(true);
    try {
      const res = await apiFetch<{ message: string; user: User }>('/api/user/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          village,
          user_category: userCategory,
        }),
      });
      setAuthSession(res.user);
      setProfileMsg(
        lang === 'kn' ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.' : res.message
      );
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRemoveSaved = async (jobId: number) => {
    try {
      await apiFetch(`/api/user/saved-jobs/${jobId}`, { method: 'DELETE' });
      setSavedJobs((prev) => prev.filter((j) => j.id !== jobId));
    } catch {
      // ignore
    }
  };

  const categoryKeys = Object.keys(t.auth.categories) as Array<keyof typeof t.auth.categories>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-semibold text-emerald-700">
            {user.user_category} · {user.village}
          </div>
          <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t.dashboard.welcome}, {user.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.dashboard.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:self-auto"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{t.nav.logout}</span>
        </button>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5">
        {(
          [
            { id: 'overview', label: t.dashboard.tabs.overview, Icon: UserIcon },
            { id: 'profile', label: t.dashboard.tabs.profile, Icon: UserIcon },
            { id: 'saved', label: `${t.dashboard.tabs.saved} (${savedJobs.length})`, Icon: Bookmark },
            { id: 'recommend', label: t.dashboard.tabs.recommend, Icon: Compass },
            { id: 'feedback', label: `${t.dashboard.tabs.feedback} (${myFeedback.length})`, Icon: MessageSquare },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              tab === item.id
                ? 'bg-white text-[#0F2942] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <item.Icon className="h-4 w-4" aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="text-xs font-semibold text-slate-500">{t.dashboard.profileTitle}</div>
                <div className="mt-2 font-display text-lg font-bold text-slate-900">
                  {user.full_name}
                </div>
                <p className="mt-1 text-sm text-slate-600">{user.email}</p>
                <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">{user.mobile}</p>
                <p className="mt-2 text-xs text-slate-600">
                  {user.village} · {user.user_category}
                </p>
                <button
                  type="button"
                  onClick={() => setTab('profile')}
                  className="mt-4 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  {t.dashboard.tabs.profile} →
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="text-xs font-semibold text-slate-500">{t.dashboard.tabs.saved}</div>
                <div className="mt-2 font-display text-3xl font-extrabold text-[#0F2942] tabular-nums">
                  {savedJobs.length}
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {lang === 'kn' ? 'ಉಳಿಸಿದ ಉದ್ಯೋಗಾವಕಾಶಗಳು' : 'Saved employment pathways'}
                </p>
                <button
                  type="button"
                  onClick={() => setTab('saved')}
                  className="mt-4 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  {t.dashboard.tabs.saved} →
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="text-xs font-semibold text-slate-500">{t.dashboard.tabs.feedback}</div>
                <div className="mt-2 font-display text-3xl font-extrabold text-emerald-700 tabular-nums">
                  {myFeedback.length}
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {lang === 'kn' ? 'ಸಲ್ಲಿಸಿದ ಸಮುದಾಯ ಪ್ರತಿಕ್ರಿಯೆಗಳು' : 'Submitted community inquiries'}
                </p>
                <button
                  type="button"
                  onClick={() => setTab('feedback')}
                  className="mt-4 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  {t.dashboard.tabs.feedback} →
                </button>
              </div>
            </div>

            {/* Quick Links Grid */}
            <div className="grid gap-4 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => navigate('skills')}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-emerald-700"
              >
                <GraduationCap className="h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <div className="font-display text-sm font-bold text-slate-900">
                    {t.nav.skills}
                  </div>
                  <div className="text-xs text-slate-600">
                    {lang === 'kn' ? '7 ಕೌಶಲ್ಯ ಮಾರ್ಗಗಳನ್ನು ನೋಡಿ' : 'Browse 7 core skill tracks'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('training')}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-emerald-700"
              >
                <Compass className="h-6 w-6 shrink-0 text-[#0F2942]" aria-hidden="true" />
                <div>
                  <div className="font-display text-sm font-bold text-slate-900">
                    {t.nav.training}
                  </div>
                  <div className="text-xs text-slate-600">
                    {lang === 'kn' ? 'ತರಬೇತಿ ಕೇಂದ್ರಗಳನ್ನು ಹುಡುಕಿ' : 'Explore training directory'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('employment')}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-emerald-700"
              >
                <Search className="h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <div className="font-display text-sm font-bold text-slate-900">
                    {t.nav.employment}
                  </div>
                  <div className="text-xs text-slate-600">
                    {lang === 'kn' ? 'ಉದ್ಯೋಗ ಹುಡುಕಾಟ ಪ್ರಾರಂಭಿಸಿ' : 'Search jobs & official links'}
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleProfileSave}
            className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <h2 className="font-display text-xl font-bold text-slate-900">
              {t.dashboard.profileTitle}
            </h2>

            {profileErr && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {profileErr}
              </div>
            )}
            {profileMsg && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                {profileMsg}
              </div>
            )}

            <div>
              <label htmlFor="prof-email" className="block text-sm font-semibold text-slate-700">
                {t.auth.email}
              </label>
              <input
                id="prof-email"
                type="email"
                disabled
                value={user.email}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="prof-name" className="block text-sm font-semibold text-slate-700">
                {t.auth.fullName}
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-mobile" className="block text-sm font-semibold text-slate-700">
                  {t.auth.mobile}
                </label>
                <input
                  id="prof-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-village" className="block text-sm font-semibold text-slate-700">
                  {t.auth.village}
                </label>
                <input
                  id="prof-village"
                  type="text"
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-cat" className="block text-sm font-semibold text-slate-700">
                {t.auth.userCategory}
              </label>
              <select
                id="prof-cat"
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

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{t.dashboard.saveProfile}</span>
            </button>
          </form>
        )}

        {tab === 'saved' && (
          <div className="space-y-4">
            {loadingData ? (
              <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
            ) : savedJobs.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm text-slate-600">{t.dashboard.savedJobsEmpty}</p>
                <button
                  type="button"
                  onClick={() => navigate('employment')}
                  className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  {t.dashboard.browseJobsBtn}
                </button>
              </div>
            ) : (
              savedJobs.map((job) => (
                <article
                  key={job.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#0F2942]">{job.category}</div>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {pickText(lang, job.title_en, job.title_kn)}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {pickText(lang, job.employer_en, job.employer_kn)} ·{' '}
                      {pickText(lang, job.location_en, job.location_kn)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <a
                      href={job.official_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <span>{t.employment.applyBtn}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleRemoveSaved(job.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.dashboard.removeSaved}</span>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'recommend' && <SkillRecommender />}

        {tab === 'feedback' && (
          <div className="space-y-4">
            {myFeedback.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm text-slate-600">{t.dashboard.feedbackEmpty}</p>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="mt-4 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173A5E]"
                >
                  {t.dashboard.submitFeedbackBtn}
                </button>
              </div>
            ) : (
              myFeedback.map((fb) => (
                <article
                  key={fb.id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F2942]">{fb.category}</span>
                    <span className="font-semibold text-emerald-700">{fb.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-800">{fb.message}</p>
                  {fb.admin_note && (
                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                      <strong>Admin Note: </strong>
                      {fb.admin_note}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
