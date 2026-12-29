import React, { useState } from 'react';
import { ArrowRight, Compass, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { SkillRecommendation } from '../types';

export function SkillRecommender({ onSelectSkill }: { onSelectSkill?: (slug: string) => void }) {
  const { lang, t, apiFetch, navigate } = useApp();
  const [interests, setInterests] = useState('computers and digital work');
  const [qualification, setQualification] = useState('10th Pass');
  const [preferredCategory, setPreferredCategory] = useState('computer');
  const [careerGoal, setCareerGoal] = useState('local office or technical job');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<SkillRecommendation[]>([]);

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<{ recommendations: SkillRecommendation[] }>('/api/skills/recommend', {
        method: 'POST',
        body: JSON.stringify({ interests, qualification, preferredCategory, careerGoal }),
      });
      setResults(data.recommendations);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-2 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'kn' ? 'ಕೌಶಲ್ಯ ಮಾರ್ಗದರ್ಶಕ' : 'Skill Guidance'}</span>
        </div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          {t.skills.recommenderTitle}
        </h2>
        <p className="max-w-2xl text-sm text-slate-600">{t.skills.recommenderDesc}</p>
      </div>

      <form onSubmit={handleRecommend} className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-slate-700" htmlFor="rec-interests">
            {t.skills.qInterests}
          </label>
          <select
            id="rec-interests"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="computers and digital work">
              {lang === 'kn' ? 'ಕಂಪ್ಯೂಟರ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಕೆಲಸ' : 'Computers & Digital Work'}
            </option>
            <option value="tailoring stitching and garment design">
              {lang === 'kn' ? 'ಟೈಲರಿಂಗ್, ಹೊಲಿಗೆ ಮತ್ತು ಫ್ಯಾಷನ್' : 'Tailoring, Stitching & Design'}
            </option>
            <option value="modern farming and agriculture">
              {lang === 'kn' ? 'ಆಧುನಿಕ ಕೃಷಿ ಮತ್ತು ತೋಟಗಾರಿಕೆ' : 'Agriculture & Modern Farming'}
            </option>
            <option value="small business and shop promotion">
              {lang === 'kn' ? 'ಸಣ್ಣ ವ್ಯಾಪಾರ ಮತ್ತು ಮಾರ್ಕೆಟಿಂಗ್' : 'Small Business & Local Marketing'}
            </option>
            <option value="communication and customer service">
              {lang === 'kn' ? 'ಸಂವಹನ ಮತ್ತು ಗ್ರಾಹಕ ಸೇವೆ' : 'Communication & Customer Service'}
            </option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700" htmlFor="rec-qual">
            {t.skills.qQualification}
          </label>
          <select
            id="rec-qual"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="basic literacy or 8th pass">
              {lang === 'kn' ? 'ಮೂಲ ಸಾಕ್ಷರತೆ / 8ನೇ ತರಗತಿ' : 'Basic Literacy / 8th Pass'}
            </option>
            <option value="10th Pass">
              {lang === 'kn' ? '10ನೇ ತರಗತಿ (SSLC)' : '10th Pass (SSLC)'}
            </option>
            <option value="12th Pass / PUC">
              {lang === 'kn' ? '12ನೇ ತರಗತಿ (PUC) / ITI' : '12th Pass (PUC) / ITI'}
            </option>
            <option value="College / Degree">
              {lang === 'kn' ? 'ಕಾಲೇಜು / ಪದವಿ' : 'College / Degree'}
            </option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700" htmlFor="rec-cat">
            {t.skills.qCategory}
          </label>
          <select
            id="rec-cat"
            value={preferredCategory}
            onChange={(e) => setPreferredCategory(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="computer">{lang === 'kn' ? 'ಕಂಪ್ಯೂಟರ್ ಮತ್ತು ಐಟಿ' : 'Computer & IT'}</option>
            <option value="tailoring">{lang === 'kn' ? 'ಟೈಲರಿಂಗ್ ಮತ್ತು ವಿನ್ಯಾಸ' : 'Tailoring & Apparel'}</option>
            <option value="agriculture">{lang === 'kn' ? 'ಕೃಷಿ ಮತ್ತು ತೋಟಗಾರಿಕೆ' : 'Agriculture'}</option>
            <option value="marketing">{lang === 'kn' ? 'ಡಿಜಿಟಲ್ ಮಾರ್ಕೆಟಿಂಗ್' : 'Digital Marketing'}</option>
            <option value="entrepreneurship">{lang === 'kn' ? 'ಉದ್ಯಮಶೀಲತೆ' : 'Entrepreneurship'}</option>
            <option value="communication">{lang === 'kn' ? 'ಸಂವಹನ ಕೌಶಲ್ಯಗಳು' : 'Communication'}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700" htmlFor="rec-goal">
            {t.skills.qGoal}
          </label>
          <select
            id="rec-goal"
            value={careerGoal}
            onChange={(e) => setCareerGoal(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="local office or technical job">
              {lang === 'kn' ? 'ಸ್ಥಳೀಯ ಕಚೇರಿ ಅಥವಾ ತಾಂತ್ರಿಕ ಉದ್ಯೋಗ' : 'Local Office or Technical Job'}
            </option>
            <option value="self-employment or small business">
              {lang === 'kn' ? 'ಸ್ವಯಂ ಉದ್ಯೋಗ ಅಥವಾ ಸಣ್ಣ ವ್ಯಾಪಾರ' : 'Self-Employment or Micro-Business'}
            </option>
            <option value="government or private apprenticeship">
              {lang === 'kn' ? 'ಸರ್ಕಾರಿ ಅಥವಾ ಖಾಸಗಿ ಅಪ್ರೆಂಟಿಸ್‌ಶಿಪ್' : 'Govt / Private Sector Placement'}
            </option>
            <option value="modernize family farming income">
              {lang === 'kn' ? 'ಕೃಷಿ ಆದಾಯವನ್ನು ಆಧುನೀಕರಿಸುವುದು' : 'Improve Family Farming Income'}
            </option>
          </select>
        </div>

        <div className="sm:col-span-2 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{t.skills.getRecommendations}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-6 grid gap-4 md:grid-cols-3 border-t border-slate-100 pt-6">
          {results.map((rec, index) => (
            <div
              key={rec.skill.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5"
            >
              <div>
                <div className="text-xs font-semibold text-emerald-700">
                  {lang === 'kn' ? `ಶಿಫಾರಸು #${index + 1}` : `Match #${index + 1}`} · {rec.skill.level}
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                  {pickText(lang, rec.skill.name_en, rec.skill.name_kn)}
                </h3>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t.skills.whyRecommended}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {pickText(lang, rec.reason_en, rec.reason_kn)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onSelectSkill) {
                    onSelectSkill(rec.skill.slug);
                  } else {
                    navigate('skills');
                  }
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:text-emerald-700"
              >
                <span>{t.skills.viewDetails}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
