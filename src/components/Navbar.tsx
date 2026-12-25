import { useState } from 'react';
import { ChevronDown, User } from 'lucide-react';
import type { LanguageCode } from '../types/letter';
import { COPY } from '../utils/i18n';

interface NavbarProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  onHome: () => void;
  onOpenLetters: () => void;
}

const LANG_OPTIONS: { code: LanguageCode; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ar', label: 'العربية', short: 'AR' },
  { code: 'fr', label: 'Français', short: 'FR' },
];

export function Navbar({ lang, onChangeLang, onHome, onOpenLetters }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = COPY[lang];

  return (
    <header className="relative z-40 w-full">
      <div className="mx-auto flex h-18 max-w-[1380px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
        {/* Left: Wax-seal monogram + wordmark */}
        <button
          type="button"
          onClick={onHome}
          className="inline-flex cursor-pointer items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#39317f]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#221d4a] font-[family-name:var(--font-display)] text-sm font-bold text-[#faf6ee] shadow-[0_2px_0_#221d4a]"
            style={{
              background: 'radial-gradient(circle at 32% 28%, #6d5fc2, #39317f 55%, #241d58 100%)',
            }}
          >
            L
          </span>
          <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[#221d4a]">
            {t.brand}
          </span>
        </button>

        {/* Right: Language switcher + My letters (free, no paywall) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative">
            <button
              type="button"
              aria-label="Change language"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="story-btn-ghost inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0"
            >
              <span>{lang.toUpperCase()}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="story-card-soft absolute right-0 mt-2 min-w-[130px] overflow-hidden rounded-xl py-1 z-50"
              >
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onChangeLang(opt.code);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-xs font-medium transition-colors hover:bg-[#eae4fa] ${
                      lang === opt.code ? 'text-[#39317f] font-bold' : 'text-[#221d4a]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono text-[10px] opacity-70">{opt.short}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenLetters}
            className="story-btn-ghost inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <User className="h-3.5 w-3.5 text-[#39317f]" />
            <span>{t.myLetters}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
