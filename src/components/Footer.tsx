import React from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Footer() {
  const { lang, t, navigate } = useApp();

  return (
    <footer className="border-t border-slate-200 bg-[#0F2942] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="font-display text-xl font-extrabold tracking-tight text-white">
              {t.brand}
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              {t.hero.description}
            </p>
            <div className="flex items-start gap-2 pt-1 text-xs text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                {lang === 'kn'
                  ? 'ಮಾದಲು ಗ್ರಾಮ, ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕು, ಹಾಸನ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ - 573117'
                  : 'Madalu Village, Arsikere Taluk, Hassan District, Karnataka, India - 573117'}
              </span>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              {lang === 'kn' ? 'ಪೋರ್ಟಲ್ ವಿಭಾಗಗಳು' : 'Portal Sections'}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('skills')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.skills}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('training')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.training}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('employment')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.employment}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('schemes')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.schemes}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              {lang === 'kn' ? 'ಅಧಿಕೃತ ರಾಷ್ಟ್ರೀಯ ಪೋರ್ಟಲ್‌ಗಳು' : 'Official National Portals'}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <a
                  href="https://www.ncs.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <span>National Career Service (NCS)</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.skillindiadigital.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <span>Skill India Digital</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://udyamregistration.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <span>Udyam MSME Registration</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              {lang === 'kn' ? 'ಸಹಾಯ ಮತ್ತು ನಿರ್ವಹಣೆ' : 'Support & Access'}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.contact}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-white transition-colors"
                >
                  {lang === 'kn' ? 'ನಿರ್ವಾಹಕರ ಲಾಗಿನ್' : 'Administrator Console'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-700/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} GramConnect · Madalu, Arsikere Taluk, Hassan, Karnataka 573117.
          </p>
          <p>
            {lang === 'kn'
              ? 'ಮಾದರಿ ದಾಖಲೆಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ; ದೃಢೀಕೃತ ಹುದ್ದೆಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಲಿಂಕ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.'
              : 'Demonstration records are clearly labelled; verify live openings on linked official government portals.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
