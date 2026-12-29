import React, { useState } from 'react';
import { MapPin, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  const { lang, t, navigate } = useApp();
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid items-stretch gap-10 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Madalu · Arsikere · Hassan · Karnataka 573117</span>
          </div>
          <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t.about.pageTitle}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">{t.about.pageDesc}</p>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {lang === 'kn'
              ? 'ಗ್ರಾಮೀಣ ವಿದ್ಯಾರ್ಥಿಗಳು, ನಿರುದ್ಯೋಗಿ ಯುವಕರು, ಮಹಿಳೆಯರು ಮತ್ತು ರೈತರು ನಂಬಲರ್ಹ ತರಬೇತಿ ಮಾಹಿತಿ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ಉದ್ಯೋಗ ಮಾರ್ಗಗಳನ್ನು ಸುಲಭವಾಗಿ ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಪಡೆಯಲು ಗ್ರಾಮ್‌ಕನೆಕ್ಟ್ ನೆರವಾಗುತ್ತದೆ.'
              : 'Rural residents often miss out on valuable skill programmes, district apprenticeships, and welfare schemes due to fragmented information and language barriers. GramConnect brings verified official portals, bilingual guidance, and local training visibility together in one accessible community platform.'}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('skills')}
              className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {t.hero.exploreSkills}
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F2942] hover:bg-slate-50"
            >
              {t.nav.contact}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:h-full lg:min-h-[340px]">
            {!imgErr ? (
              <img
                src="/src/assets/images/community_madalu_1797313975230.jpg"
                alt="Green rural village landscape in Hassan district, Karnataka with community civic center"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-[#0F2942] p-8 text-white">
                <span className="font-display text-xl font-bold">Madalu, Arsikere Taluk - 573117</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <Users className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            {lang === 'kn' ? 'ಸಮುದಾಯ ಕೇಂದ್ರಿತ' : 'Built for Rural Residents'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {lang === 'kn'
              ? 'ವಿದ್ಯಾರ್ಥಿಗಳು, ಮಹಿಳಾ ಸ್ವಸಹಾಯ ಸಂಘಗಳು, ರೈತರು ಮತ್ತು ಮೊದಲ ಬಾರಿಯ ಡಿಜಿಟಲ್ ಬಳಕೆದಾರರಿಗೆ ಸರಳ ನ್ಯಾವಿಗೇಷನ್.'
              : 'Simple, mobile-friendly navigation in English and Kannada tailored for students, women SHGs, farmers, and first-time job seekers.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <ShieldCheck className="h-6 w-6 text-[#0F2942]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            {lang === 'kn' ? 'ಪಾರದರ್ಶಕ ಮಾಹಿತಿ' : 'Verified vs Sample Transparency'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {lang === 'kn'
              ? 'ನಾವು ನಕಲಿ ಹುದ್ದೆಗಳು ಅಥವಾ ನಕಲಿ ಫೋನ್ ಸಂಖ್ಯೆಗಳನ್ನು ರಚಿಸುವುದಿಲ್ಲ. ಮಾದರಿ ದಾಖಲೆಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ.'
              : 'We never fabricate active vacancies or private contact numbers. Official pathways link straight to NCS, Skill India, and Udyam, while illustrative records are clearly marked.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <MapPin className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            {lang === 'kn' ? 'ಸ್ಥಳೀಯ ಗಮನ: ಮಾದಲು 573117' : 'Initial Focus: Madalu 573117'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {lang === 'kn'
              ? 'ಮಾದಲು ಗ್ರಾಮ ಮತ್ತು ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕಿನ ತೆಂಗು, ರಾಗಿ ಮತ್ತು ಕಿರು-ಉದ್ಯಮ ಪರಿಸರಕ್ಕೆ ಅನುಗುಣವಾದ ಕೌಶಲ್ಯಗಳು.'
              : 'Curated around the local economy of Madalu and Arsikere Taluk in Hassan district—bridging agriculture, tailoring, digital literacy, and micro-entrepreneurship.'}
          </p>
        </div>
      </div>
    </div>
  );
}
