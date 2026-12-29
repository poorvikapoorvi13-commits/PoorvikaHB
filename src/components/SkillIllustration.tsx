import React, { useState } from 'react';
import {
  Briefcase,
  Code2,
  Laptop,
  Megaphone,
  MessageSquare,
  Scissors,
  Sprout,
} from 'lucide-react';

interface SkillIllustrationProps {
  imageKey: string;
  alt: string;
  className?: string;
}

const IMAGE_PATHS: Record<string, string> = {
  agriculture: '/src/assets/images/skill_agriculture_1797313973550.jpg',
  tailoring: '/src/assets/images/skill_tailoring_1797313975147.jpg',
};

export function SkillIllustration({ imageKey, alt, className = 'h-44 w-full' }: SkillIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = IMAGE_PATHS[imageKey];

  if (photoSrc && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={photoSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Bespoke rural-tech vector motif cards for remaining skill tracks or image fallback
  const palettes: Record<
    string,
    { bg: string; accent: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    digital: {
      bg: 'from-[#0F2942] via-[#173A5E] to-[#134E4A]',
      accent: 'text-emerald-300',
      Icon: Laptop,
    },
    programming: {
      bg: 'from-[#0F2942] via-[#1E3A5F] to-[#164E63]',
      accent: 'text-sky-300',
      Icon: Code2,
    },
    marketing: {
      bg: 'from-[#14532D] via-[#166534] to-[#0F2942]',
      accent: 'text-emerald-200',
      Icon: Megaphone,
    },
    communication: {
      bg: 'from-[#1E3A5F] via-[#0F2942] to-[#14532D]',
      accent: 'text-teal-200',
      Icon: MessageSquare,
    },
    entrepreneurship: {
      bg: 'from-[#166534] via-[#14532D] to-[#0F2942]',
      accent: 'text-amber-200',
      Icon: Briefcase,
    },
    agriculture: {
      bg: 'from-[#14532D] via-[#166534] to-[#0F2942]',
      accent: 'text-emerald-200',
      Icon: Sprout,
    },
    tailoring: {
      bg: 'from-[#0F2942] via-[#1E3A5F] to-[#14532D]',
      accent: 'text-emerald-200',
      Icon: Scissors,
    },
  };

  const theme = palettes[imageKey] || palettes.digital;
  const IconComp = theme.Icon;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${theme.bg} ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
        viewBox="0 0 400 200"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="340" cy="40" r="85" stroke="white" strokeWidth="1" />
        <circle cx="340" cy="40" r="55" stroke="white" strokeWidth="1" />
        <path d="M0 165 Q 120 120 240 160 T 400 135" stroke="white" strokeWidth="1.5" />
      </svg>
      <div className="relative flex flex-col items-center gap-2">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm">
          <IconComp className={`h-7 w-7 ${theme.accent}`} />
        </div>
      </div>
    </div>
  );
}
