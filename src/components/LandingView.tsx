import { useState } from 'react';
import { Code2, Heart, MailOpen, Play } from 'lucide-react';
import type { LanguageCode, LetterRecord } from '../types/letter';
import { DEMO_GALAXY_LETTER, DEMO_LETTERS } from '../data/templates';
import { COPY } from '../utils/i18n';
import { InteractiveEnvelope } from './InteractiveEnvelope';

interface LandingViewProps {
  lang: LanguageCode;
  onCreate: (templateId?: string) => void;
  onTryDemo: (letter: LetterRecord) => void;
  onOpenLetters: () => void;
  onOpenPython: () => void;
}

const PREVIEW_META: Record<string, { emoji: string; title: string; sky: string; img: string }> = {
  'demo-love': {
    emoji: '❤️',
    title: 'Love',
    sky: 'from-[#0d1436] via-[#1b214d] to-[#080b1f]',
    img: '/src/assets/images/memory_couple_sunset_1797963883933.jpg',
  },
  'demo-birthday': {
    emoji: '🎂',
    title: 'Birthday',
    sky: 'from-[#281122] via-[#401d35] to-[#130812]',
    img: '/src/assets/images/memory_birthday_candles_1797963884957.jpg',
  },
  'demo-custom': {
    emoji: '🎨',
    title: 'Custom',
    sky: 'from-[#0a211b] via-[#14372f] to-[#06110e]',
    img: '/src/assets/images/memory_rooftop_evening_1797963886711.jpg',
  },
};

export function LandingView({
  lang,
  onCreate,
  onTryDemo,
  onOpenLetters,
  onOpenPython,
}: LandingViewProps) {
  const [heroCracked, setHeroCracked] = useState(false);
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  return (
    <main className="relative overflow-hidden">
      {/* Subtle floating luminous specks across lavender sky */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {[
          'top-[9%] left-[9%] h-1.5 w-1.5',
          'top-[18%] right-[12%] h-2 w-2',
          'top-[34%] left-[14%] h-1 w-1',
          'top-[46%] right-[8%] h-1.5 w-1.5',
          'top-[62%] left-[7%] h-2 w-2',
          'top-[74%] right-[15%] h-1 w-1',
          'top-[26%] left-[35%] h-1 w-1',
          'top-[82%] left-[26%] h-1.5 w-1.5',
          'top-[55%] right-[28%] h-1.5 w-1.5',
        ].map((pos, idx) => (
          <span
            key={idx}
            className={`animate-float-dust absolute rounded-full bg-white/90 shadow-[0_0_8px_rgba(255,255,255,0.9)] ${pos}`}
            style={{ animationDelay: `${idx * 0.7}s` }}
          />
        ))}
      </div>

      {/* HERO SECTION (Exact Lunamur layout) */}
      <section className="relative mx-auto flex max-w-4xl flex-col items-center px-5 pt-8 pb-16 text-center sm:px-8 sm:pt-12 sm:pb-20">
        <div className="mb-9 flex flex-col items-center">
          <InteractiveEnvelope
            recipientText={t.heroEnvelopeLabel}
            monogramChar="L"
            sealColor="indigo"
            size="hero"
            idleFloat
            isRtl={isRtl}
            cracked={heroCracked}
            onCrack={() => {
              setHeroCracked(true);
              window.setTimeout(() => setHeroCracked(false), 2400);
            }}
            ariaLabel={t.openThisLabel}
          />
        </div>

        <h1 className="max-w-2xl font-[family-name:var(--font-display)] text-[clamp(2.65rem,5.4vw,4.6rem)] font-bold leading-[1.08] tracking-tight text-[#39317f]">
          {t.heroTitleStart}{' '}
          <em className={`${isRtl ? 'not-italic underline decoration-[#f4c96b] decoration-4 underline-offset-8' : 'italic font-medium'}`}>
            {t.heroTitleEm}
          </em>
          {t.heroTitleEnd}
        </h1>

        <p className="mt-6 max-w-lg text-base leading-relaxed text-[#463f6d] sm:text-lg">
          {t.heroSubtitle}
        </p>

        <div className="mt-9">
          <button
            type="button"
            onClick={() => onCreate()}
            className="story-btn-primary cursor-pointer rounded-full px-10 py-3.5 text-base font-semibold whitespace-nowrap shrink-0"
          >
            {t.heroCta}
          </button>
        </div>
      </section>

      {/* THREE LIVE OCCASION CARDS */}
      <section id="examples" className="relative mx-auto max-w-[1160px] px-5 py-8 sm:px-8 sm:py-12">
        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {DEMO_LETTERS.map((demo) => {
            const meta = PREVIEW_META[demo.id];
            return (
              <figure key={demo.id} className="flex flex-col">
                <div className="story-card flex flex-col overflow-hidden rounded-[22px] p-3.5">
                  <div className="mb-3 flex items-center justify-center gap-1.5 py-0.5 text-base font-bold text-[#221d4a]">
                    <span aria-hidden="true">{meta.emoji}</span>
                    <span>{meta.title}</span>
                  </div>

                  {/* Atmospheric mini live frame */}
                  <div
                    className={`relative flex aspect-[4/4.6] w-full flex-col items-center justify-between overflow-hidden rounded-[18px] border border-[#221d4a]/15 bg-gradient-to-b ${meta.sky} px-5 py-10 text-center`}
                  >
                    <img
                      src={meta.img}
                      alt={demo.photoCaption ?? meta.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover opacity-30 transition-transform duration-700 hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-[#0a0c1f]/35 via-transparent to-[#080a19]/85"
                    />

                    {/* Ambient twinkling stars inside card */}
                    <span aria-hidden="true" className="absolute top-6 left-8 h-1 w-1 rounded-full bg-white/80 animate-pulse" />
                    <span aria-hidden="true" className="absolute top-14 right-10 h-1.5 w-1.5 rounded-full bg-[#f4e7c5]/80 animate-pulse" />
                    <span aria-hidden="true" className="absolute bottom-24 left-12 h-1 w-1 rounded-full bg-white/70" />

                    <div className="relative z-10 mt-14 flex flex-col items-center">
                      <p className="font-[family-name:var(--font-hand)] text-4xl text-[#faf6ee] drop-shadow">
                        {demo.recipientName},
                      </p>
                      <p className="mt-1 font-[family-name:var(--font-hand)] text-2xl text-[#e7e1f7]/95">
                        {demo.envelopeSubtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTryDemo(demo)}
                      className="story-btn-gold relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>{t.tryBtn}</span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onCreate(demo.id)}
                  className="story-btn-ghost mt-3.5 mx-auto inline-flex cursor-pointer items-center justify-center rounded-full px-7 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                >
                  {t.copyEditBtn}
                </button>
              </figure>
            );
          })}
        </div>

        <div className="mt-14 max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.14] text-[#39317f]">
            {t.examplesHeading}
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-[#463f6d]">
            {t.examplesSub}
          </p>
        </div>
      </section>

      {/* GALAXY OF LOVE SPOTLIGHT */}
      <section id="galaxy" className="relative mx-auto max-w-[1040px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="story-card grid grid-cols-1 items-stretch overflow-hidden rounded-[26px] lg:grid-cols-12">
          <div className="relative min-h-[290px] bg-[#080b1f] lg:col-span-6">
            <img
              src="/src/assets/images/galaxy_love_showcase_1797963883973.jpg"
              alt="A galaxy made of I love you in many languages forming a glowing portrait"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover lg:absolute lg:inset-0"
            />
            <span className="absolute top-4 left-4 rounded-full border border-[#221d4a] bg-[#f4c96b] px-3 py-0.5 text-xs font-bold text-[#221d4a]">
              {t.galaxyBadge}
            </span>
          </div>

          <div className="flex flex-col justify-center bg-[#faf6ee] p-8 sm:p-12 lg:col-span-6">
            <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.2vw,2.75rem)] font-bold text-[#39317f]">
              {t.galaxyHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#463f6d]">
              {t.galaxySub}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onTryDemo(DEMO_GALAXY_LETTER)}
                className="story-btn-gold cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold whitespace-nowrap shrink-0"
              >
                {t.galaxySeeExample}
              </button>
              <button
                type="button"
                onClick={() => onCreate('demo-galaxy')}
                className="story-btn-ghost cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold whitespace-nowrap shrink-0"
              >
                {t.galaxyMakeOne}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* THREE-STEP RITUAL */}
      <section id="ritual" className="relative mx-auto max-w-[920px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,3.1rem)] font-bold text-[#39317f]">
            {t.ritualHeading}
          </h2>
          <p className="mt-3 text-base text-[#463f6d]">{t.ritualSub}</p>
        </div>

        <ol className="mt-12 space-y-11">
          <li className="border-b border-[#221d4a]/15 pb-10">
            <div className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#221d4a] bg-[#f4c96b] font-mono text-xs font-bold tabular-nums text-[#221d4a]">
                01
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#221d4a]">
                {t.step1Title}
              </h3>
            </div>
            <p className="mt-3 max-w-xl pl-12 text-base leading-relaxed text-[#463f6d]">
              {t.step1Body}
            </p>
            <div className="mt-5 flex items-center gap-3 pl-12">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#221d4a] font-[family-name:var(--font-display)] text-lg font-bold text-[#faf6ee] shadow-[0_3px_0_#221d4a]"
                style={{ background: 'radial-gradient(circle at 30% 30%, #6d5fc2, #39317f)' }}
              >
                L
              </span>
              <span className="font-[family-name:var(--font-hand)] text-2xl text-[#534c78]">
                {t.step1Caption}
              </span>
            </div>
          </li>

          <li className="border-b border-[#221d4a]/15 pb-10">
            <div className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#221d4a] bg-[#f4c96b] font-mono text-xs font-bold tabular-nums text-[#221d4a]">
                02
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#221d4a]">
                {t.step2Title}
              </h3>
            </div>
            <p className="mt-3 max-w-xl pl-12 text-base leading-relaxed text-[#463f6d]">
              {t.step2Body}
            </p>
            <p className="mt-4 pl-12 font-[family-name:var(--font-hand)] text-3xl text-[#39317f]">
              {t.step2Caption}
            </p>
          </li>

          <li>
            <div className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#221d4a] bg-[#f4c96b] font-mono text-xs font-bold tabular-nums text-[#221d4a]">
                03
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#221d4a]">
                {t.step3Title}
              </h3>
            </div>
            <p className="mt-3 max-w-xl pl-12 text-base leading-relaxed text-[#463f6d]">
              {t.step3Body}
            </p>
            <div className="mt-5 pl-12">
              <div className="story-card-soft inline-flex items-center gap-4 rounded-full px-5 py-2 text-xs font-semibold text-[#221d4a]">
                <span className="font-mono text-[#534c78]">lunamora/l/…</span>
                <span className="text-[#39317f]">{t.step3Save}</span>
              </div>
            </div>
          </li>
        </ol>
      </section>

      {/* YOU'LL KNOW FIRST */}
      <section className="relative mx-auto max-w-[920px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.4vw,2.75rem)] font-bold text-[#39317f]">
              {t.knowHeading}
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-[#463f6d]">{t.knowBody}</p>
            <p className="mt-2 text-sm text-[#5f5785]">{t.knowSub}</p>
          </div>
          <div className="space-y-4 md:col-span-6">
            <div className="story-card-soft flex items-center gap-4 rounded-2xl p-4.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#221d4a]/20 bg-[#eae4fa] text-[#39317f]">
                <MailOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#221d4a]">{t.notif1}</p>
                <p className="text-xs text-[#5f5785]">{t.nowLabel}</p>
              </div>
            </div>
            <div className="story-card-soft flex items-center gap-4 rounded-2xl p-4.5 md:translate-x-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#221d4a]/20 bg-[#f4c96b]/40 text-[#221d4a]">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#221d4a]">{t.notif2}</p>
                <p className="text-xs text-[#5f5785]">{t.nowLabel}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="relative mx-auto max-w-3xl px-5 py-16 text-center sm:px-8 sm:py-24">
        <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.16] text-[#39317f]">
          {t.closingHeading}
        </h2>
        <div className="mt-9 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => onCreate()}
            className="story-btn-primary cursor-pointer rounded-full px-10 py-3.5 text-base font-semibold whitespace-nowrap shrink-0"
          >
            {t.closingCta}
          </button>
          <p className="text-sm text-[#5f5785]">{t.closingHint}</p>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="border-t border-[#221d4a]/15 bg-[#faf6ee]/75">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-6 px-5 py-10 sm:flex-row sm:px-8">
          <div className="flex flex-col items-center sm:items-start">
            <p className="font-[family-name:var(--font-display)] text-xl font-bold text-[#221d4a]">
              {t.brand}
            </p>
            <p className="mt-0.5 text-xs text-[#5f5785]">
              {t.footerTagline} · {t.footerFreeNote}
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#3e3766]">
            <button type="button" onClick={() => onCreate()} className="cursor-pointer hover:text-[#221d4a]">
              {t.heroCta}
            </button>
            <button
              type="button"
              onClick={() => onTryDemo(DEMO_GALAXY_LETTER)}
              className="cursor-pointer hover:text-[#221d4a]"
            >
              {t.galaxyHeading}
            </button>
            <button type="button" onClick={onOpenLetters} className="cursor-pointer hover:text-[#221d4a]">
              {t.myLetters}
            </button>
            <button
              type="button"
              onClick={onOpenPython}
              className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[#221d4a]"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>{t.footerPython}</span>
            </button>
          </nav>
        </div>
      </footer>
    </main>
  );
}
