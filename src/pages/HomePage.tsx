import React, { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, MapPin, Search } from 'lucide-react';
import { SkillIllustration } from '../components/SkillIllustration';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { Job, Opportunity, Skill } from '../types';

interface StatsData {
  live: {
    skillsCount: number;
    trainingCount: number;
    jobsCount: number;
    schemesCount: number;
    usersCount: number;
  };
  sampleCommunityStats: {
    label: string;
    residentsReached: number;
    trainingProgramsListed: number;
    skillTracksAvailable: number;
    localPanchayatPin: string;
  };
}

export function HomePage() {
  const { lang, t, navigate, apiFetch, user } = useApp();
  const [searchInput, setSearchInput] = useState('');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const [skillsRes, oppRes, jobsRes, statsRes] = await Promise.all([
          apiFetch<{ skills: Skill[] }>('/api/skills'),
          apiFetch<{ opportunities: Opportunity[] }>('/api/opportunities'),
          apiFetch<{ jobs: Job[] }>('/api/jobs'),
          apiFetch<StatsData>('/api/stats'),
        ]);
        setSkills(skillsRes.skills.slice(0, 4));
        setOpportunities(oppRes.opportunities.slice(0, 4));
        setJobs(jobsRes.jobs.slice(0, 3));
        setStats(statsRes);
      } catch {
        // silent initial load guard
      }
    })();
  }, [apiFetch]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      navigate('employment');
      return;
    }
    const skillMatch = skills.some(
      (s) =>
        s.name_en.toLowerCase().includes(q.toLowerCase()) ||
        s.description_en.toLowerCase().includes(q.toLowerCase())
    );
    navigate(skillMatch ? 'skills' : 'employment', q);
  };

  return (
    <div className="bg-slate-50">
      {/* HERO SECTION */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            {/* Left Copy & Controls */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.hero.locationTag}</span>
              </div>

              <h1
                className="font-display mt-3 max-w-2xl text-slate-900 font-extrabold tracking-tight"
                style={{
                  fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)',
                  lineHeight: 1.12,
                  textWrap: 'balance',
                }}
              >
                {t.hero.heading}
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {t.hero.description}
              </p>

              {/* Course & Job Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-7 flex flex-col gap-2 sm:flex-row sm:items-center max-w-xl rounded-xl border border-slate-300 bg-slate-50 p-1.5 focus-within:border-emerald-700 focus-within:bg-white transition-colors"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={t.hero.searchPlaceholder}
                    aria-label={t.hero.searchPlaceholder}
                    className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="shrink-0 whitespace-nowrap rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173A5E]"
                >
                  {t.hero.searchButton}
                </button>
              </form>

              {/* Hero Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('skills')}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  <span>{t.hero.exploreSkills}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('employment')}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F2942] transition-colors hover:bg-slate-50"
                >
                  <span>{t.hero.findJobs}</span>
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => navigate('register')}
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-emerald-700 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                  >
                    <span>{t.hero.registerNow}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Visual Anchor */}
            <div className="lg:col-span-5">
              <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:h-full lg:min-h-[380px]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_rural_learning_1797313975168.jpg"
                    alt="Rural youth and women learning digital skills at a community training hub in Karnataka"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F2942] to-emerald-800 p-8 text-center text-white">
                    <div>
                      <p className="font-display text-2xl font-bold">GramConnect Madalu</p>
                      <p className="mt-2 text-sm text-emerald-100">Arsikere Taluk · Hassan District</p>
                    </div>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-xs font-medium text-emerald-200">
                    {lang === 'kn' ? 'ಗ್ರಾಮೀಣ ಕೌಶಲ್ಯ ಮತ್ತು ಉದ್ಯೋಗ ವೇದಿಕೆ' : 'Rural Skill & Livelihood Portal'}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">
                    {lang === 'kn'
                      ? 'ಮಾದಲು, ಅರಸೀಕೆರೆ ಮತ್ತು ಹಾಸನ ಜಿಲ್ಲೆಗಾಗಿ'
                      : 'Serving Madalu, Arsikere & Hassan Communities'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width Demonstration Statistics Strip */}
          <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
              <span className="text-xs font-semibold text-slate-600">{t.stats.sampleNotice}</span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">PIN 573117</span>
            </div>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              <div>
                <div className="font-display text-2xl font-extrabold text-[#0F2942] tabular-nums">
                  {stats?.sampleCommunityStats.residentsReached ?? 420}+
                </div>
                <div className="mt-0.5 text-xs text-slate-600">{t.stats.residentsReached}</div>
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold text-emerald-700 tabular-nums">
                  {stats?.live.skillsCount ?? 7}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">{t.stats.skillTracks}</div>
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold text-[#0F2942] tabular-nums">
                  {stats?.live.trainingCount ?? 5}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">{t.stats.trainingListings}</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  573117
                </div>
                <div className="mt-0.5 text-xs text-slate-600">{t.stats.panchayatPin}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SKILL CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t.home.featuredSkillsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">{t.home.featuredSkillsSub}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('skills')}
            className="inline-flex items-center gap-1.5 self-start whitespace-nowrap text-sm font-semibold text-emerald-700 hover:text-emerald-800 sm:self-auto"
          >
            <span>{t.home.viewAllSkills}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map((skill) => (
            <article
              key={skill.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow duration-200 hover:shadow-md"
            >
              <SkillIllustration
                imageKey={skill.image_key}
                alt={pickText(lang, skill.name_en, skill.name_kn)}
                className="h-40 w-full"
              />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    <span>{skill.level}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{pickText(lang, skill.duration_en, skill.duration_kn)}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                    {pickText(lang, skill.name_en, skill.name_kn)}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {pickText(lang, skill.description_en, skill.description_kn)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('skills')}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:text-emerald-700"
                >
                  <span>{t.skills.viewDetails}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* LOCAL OPPORTUNITY BOARD & FEATURED OPPORTUNITIES */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Local Opportunity Board */}
            <div className="lg:col-span-7">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    {t.home.featuredOppTitle}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{t.home.featuredOppSub}</p>
                </div>
              </div>

              <div className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/50">
                {opportunities.map((opp) => (
                  <div key={opp.id} className="p-5 transition-colors hover:bg-white">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-emerald-800">{opp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.verification_label}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pickText(lang, opp.location_en, opp.location_kn)}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                      {pickText(lang, opp.title_en, opp.title_kn)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {pickText(lang, opp.summary_en, opp.summary_kn)}
                    </p>
                    {opp.official_link && (
                      <a
                        href={opp.official_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:text-emerald-700"
                      >
                        <span>{t.employment.applyBtn}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Featured Employment Pathways */}
            <div className="lg:col-span-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    {t.nav.employment}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {lang === 'kn'
                      ? 'ಅಧಿಕೃತ ವೃತ್ತಿ ಪೋರ್ಟಲ್‌ಗಳು ಮತ್ತು ಸ್ಥಳೀಯ ಮಾದರಿಗಳು'
                      : 'Official career portals and local pathways'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('employment')}
                  className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  <span>{t.home.viewEmployment}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {jobs.map((job) => (
                  <article
                    key={job.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm"
                  >
                    <div className="text-xs text-slate-500">
                      <span className="font-semibold text-[#0F2942]">{job.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {job.is_sample
                          ? lang === 'kn'
                            ? 'ಮಾದರಿ ಪಟ್ಟಿ'
                            : 'Sample Listing'
                          : lang === 'kn'
                            ? 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್'
                            : 'Official Portal'}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                      {pickText(lang, job.title_en, job.title_kn)}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {pickText(lang, job.employer_en, job.employer_kn)} ·{' '}
                      {pickText(lang, job.location_en, job.location_kn)}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <a
                        href={job.official_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                      >
                        <span>{t.employment.applyBtn}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => navigate('employment')}
                        className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                      >
                        {t.skills.viewDetails}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED OFFICIAL PORTALS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t.home.officialResourcesTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">{t.home.officialResourcesSub}</p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            {
              title: 'National Career Service (NCS)',
              descEn: 'Official Ministry of Labour portal for verified government & private job notifications across Karnataka.',
              descKn: 'ಕರ್ನಾಟಕದಾದ್ಯಂತ ದೃಢೀಕೃತ ಸರ್ಕಾರಿ ಮತ್ತು ಖಾಸಗಿ ಉದ್ಯೋಗ ಮಾಹಿತಿಗಾಗಿ ಭಾರತ ಸರ್ಕಾರದ ಅಧಿಕೃತ ಪೋರ್ಟಲ್.',
              url: 'https://www.ncs.gov.in/',
            },
            {
              title: 'Skill India Digital',
              descEn: 'Discover NSQF-certified vocational courses, PMKVY centres, and apprenticeship opportunities near Hassan.',
              descKn: 'ಹಾಸನದ ಹತ್ತಿರದ ಮಾನ್ಯತೆ ಪಡೆದ ವೃತ್ತಿಪರ ಕೋರ್ಸ್‌ಗಳು, PMKVY ಕೇಂದ್ರಗಳು ಮತ್ತು ಅಪ್ರೆಂಟಿಸ್‌ಶಿಪ್ ಹುಡುಕಿ.',
              url: 'https://www.skillindiadigital.gov.in/',
            },
            {
              title: 'Udyam Registration (MSME)',
              descEn: 'Zero-cost official registration for rural artisans, tailors, and micro-enterprises seeking bank credit.',
              descKn: 'ಗ್ರಾಮೀಣ ಕುಶಲಕರ್ಮಿಗಳು, ಟೈಲರ್‌ಗಳು ಮತ್ತು ಸಣ್ಣ ಉದ್ಯಮಗಳಿಗೆ ಉಚಿತ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ನೋಂದಣಿ.',
              url: 'https://udyamregistration.gov.in/',
            },
          ].map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-emerald-700"
            >
              <div>
                <h3 className="font-display text-base font-bold text-[#0F2942]">{portal.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {lang === 'kn' ? portal.descKn : portal.descEn}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <span>{portal.url.replace('https://', '')}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
