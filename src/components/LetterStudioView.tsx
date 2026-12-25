import { useEffect, useState, type ChangeEvent } from 'react';
import { ArrowLeft, Check, Copy, ExternalLink, ImagePlus, Trash2 } from 'lucide-react';
import {
  FINALE_LABELS,
  FONT_OPTIONS,
  THEME_PALETTES,
  type AtmosphereTheme,
  type FinaleType,
  type HandwritingFont,
  type LanguageCode,
  type LetterRecord,
} from '../types/letter';
import { COPY } from '../utils/i18n';
import { musicBox, type MusicChoice } from '../utils/musicBox';
import { buildShareUrl, generateLetterId, validateLetterInput } from '../utils/letterStore';
import { InteractiveEnvelope } from './InteractiveEnvelope';

interface LetterStudioViewProps {
  lang: LanguageCode;
  initialTemplate?: LetterRecord | null;
  editingLetter?: LetterRecord | null;
  onSave: (letter: LetterRecord, isUpdate: boolean) => void;
  onPreviewNow: (letter: LetterRecord) => void;
  onBack: () => void;
}

type StudioStep = 'envelope' | 'letter' | 'galaxy';

const THEME_ORDER: AtmosphereTheme[] = ['plum', 'indigo', 'emerald', 'midnight'];

export function LetterStudioView({
  lang,
  initialTemplate,
  editingLetter,
  onSave,
  onPreviewNow,
  onBack,
}: LetterStudioViewProps) {
  const source = editingLetter ?? initialTemplate;
  const isEditing = Boolean(editingLetter);
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const [step, setStep] = useState<StudioStep>('envelope');
  const [recipientName, setRecipientName] = useState(
    editingLetter ? editingLetter.recipientName : initialTemplate?.recipientName ?? ''
  );
  const [greeting, setGreeting] = useState(source?.greeting ?? t.greetingPlaceholder);
  const [senderName, setSenderName] = useState(source?.senderName ?? '');
  const [envelopeSubtitle, setEnvelopeSubtitle] = useState(
    source?.envelopeSubtitle ?? 'a letter for you'
  );
  const [body, setBody] = useState(source?.body ?? '');
  const [font, setFont] = useState<HandwritingFont>(source?.font ?? 'ruqaa');
  const [theme, setTheme] = useState<AtmosphereTheme>(source?.theme ?? 'plum');
  const [sealColor, setSealColor] = useState(source?.sealColor ?? THEME_PALETTES[source?.theme ?? 'plum'].defaultSeal);
  const [finale, setFinale] = useState<FinaleType>(source?.finale ?? 'galaxy');
  const [music, setMusic] = useState<MusicChoice>(source?.music ?? 'love');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(source?.photoUrl);
  const [photoCaption, setPhotoCaption] = useState(source?.photoCaption ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedLetter, setSavedLetter] = useState<LetterRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const activeTheme = THEME_PALETTES[theme];
  const fontClass =
    font === 'ruqaa'
      ? isRtl
        ? 'font-[family-name:var(--font-hand-rtl)]'
        : 'font-[family-name:var(--font-hand)]'
      : FONT_OPTIONS.find((f) => f.id === font)?.className ?? '';

  useEffect(() => {
    return () => musicBox.stop();
  }, []);

  const handleSelectTheme = (nextTheme: AtmosphereTheme) => {
    setTheme(nextTheme);
    setSealColor(THEME_PALETTES[nextTheme].defaultSeal);
  };

  const handleSelectMusic = (choice: MusicChoice) => {
    setMusic(choice);
    if (choice === 'none') {
      musicBox.stop();
    } else {
      musicBox.start(choice);
      window.setTimeout(() => musicBox.stop(), 3500);
    }
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateFree = () => {
    const cleanName = recipientName.trim();
    const validation = validateLetterInput({
      recipientName: cleanName,
      body: body.trim(),
      senderName: senderName.trim(),
    });

    if (!validation.valid) {
      if (validation.errors.recipientName) {
        setErrorMsg(validation.errors.recipientName);
        setStep('envelope');
        return;
      }
      if (validation.errors.body) {
        setErrorMsg(validation.errors.body);
        setStep('letter');
        return;
      }
    }

    setErrorMsg(null);
    musicBox.stop();

    const record: LetterRecord = {
      id: editingLetter?.id ?? generateLetterId(),
      recipientName: cleanName,
      senderName: senderName.trim() || 'Someone who cares',
      greeting: greeting.trim() || t.greetingPlaceholder,
      envelopeSubtitle: envelopeSubtitle.trim() || 'a letter for you',
      occasion: source?.occasion ?? 'love',
      body: body.trim(),
      font,
      theme,
      sealColor,
      finale,
      music,
      photoUrl,
      photoCaption: photoCaption.trim() || undefined,
      createdAt: editingLetter?.createdAt ?? new Date().toISOString(),
      openedAt: editingLetter?.openedAt,
      openCount: editingLetter?.openCount ?? 0,
      reply: editingLetter?.reply,
      isDemo: false,
    };

    onSave(record, isEditing);
    setSavedLetter(record);
    setCopied(false);
  };

  const shareUrl = savedLetter ? buildShareUrl(savedLetter) : '';

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const starryBgStyle = {
    background: `radial-gradient(ellipse 68% 58% at 50% 44%, ${activeTheme.bgMid}, ${activeTheme.bgFrom} 58%, ${activeTheme.bgTo} 100%)`,
  };

  return (
    <main
      className="relative flex min-h-screen flex-col items-center overflow-hidden px-5 pb-16 pt-6 text-[#faf6ee]"
      style={starryBgStyle}
    >
      {/* Twinkling starfield specks matching Lunamur create screen */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {[
          'top-[12%] left-[8%] h-1 w-1',
          'top-[22%] right-[14%] h-1.5 w-1.5',
          'top-[38%] left-[12%] h-1.5 w-1.5',
          'top-[56%] right-[10%] h-1 w-1',
          'top-[74%] left-[18%] h-1.5 w-1.5',
          'top-[84%] right-[24%] h-1 w-1',
          'top-[18%] left-[34%] h-1 w-1',
          'top-[66%] right-[36%] h-1 w-1',
          'top-[28%] right-[30%] h-1 w-1',
          'top-[48%] left-[26%] h-1 w-1',
        ].map((pos, idx) => (
          <span
            key={idx}
            className={`animate-float-dust absolute rounded-full ${pos}`}
            style={{ backgroundColor: activeTheme.particle, animationDelay: `${idx * 0.6}s` }}
          />
        ))}
      </div>

      {/* Top Studio Bar: circular ← back + centered Envelope / Letter / Galaxy pill switcher */}
      <header className="relative z-20 flex w-full max-w-[1380px] items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            musicBox.stop();
            onBack();
          }}
          aria-label="Back"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#221d4a] bg-[#faf6ee] text-[#221d4a] shadow-[0_2px_0_#221d4a] transition-transform hover:-translate-y-0.5"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <nav
          aria-label="Steps"
          className="inline-flex items-center gap-1 rounded-full border border-[#221d4a] bg-[#faf6ee] p-1 shadow-[0_3px_0_#221d4a]"
        >
          {(
            [
              { id: 'envelope', label: t.stepEnvelope },
              { id: 'letter', label: t.stepLetter },
              { id: 'galaxy', label: t.stepGalaxy },
            ] as { id: StudioStep; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setStep(item.id);
              }}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 sm:px-5 sm:text-sm ${
                step === item.id
                  ? 'bg-[#f4c96b] text-[#221d4a]'
                  : 'text-[#4e4672] hover:text-[#221d4a]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="w-10" aria-hidden="true" />
      </header>

      {/* Saved Link Confirmation */}
      {savedLetter ? (
        <section className="relative z-20 mx-auto my-auto flex w-full max-w-xl flex-col items-center pt-14 text-center">
          <div className="story-card w-full rounded-[26px] p-8 text-[#221d4a] sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] border-[#221d4a] bg-[#f4c96b] text-[#221d4a]">
              <Check className="h-7 w-7" />
            </div>
            <h1 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-bold">
              Ready for {savedLetter.recipientName}
            </h1>
            <p className="mt-2 text-sm text-[#4e4672]">
              Your free link is ready to send anywhere — no payment required.
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                value={shareUrl}
                dir="ltr"
                aria-label="Shareable link"
                className="w-full flex-1 rounded-xl border border-[#221d4a]/25 bg-[#f2eadb] px-3.5 py-2.5 font-mono text-xs text-[#221d4a] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="story-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Copied' : 'Copy link'}</span>
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onPreviewNow(savedLetter)}
                className="story-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-2.5 text-sm font-bold"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Open live preview</span>
              </button>
              <button
                type="button"
                onClick={() => setSavedLetter(null)}
                className="story-btn-ghost cursor-pointer rounded-full px-6 py-2.5 text-sm font-bold"
              >
                Keep editing
              </button>
            </div>
          </div>
        </section>
      ) : (
        <div className="relative z-20 mx-auto my-auto flex w-full max-w-2xl flex-col items-center pt-10 sm:pt-14">
          {errorMsg && (
            <div
              role="alert"
              className="mb-6 rounded-full border border-[#f4c96b] bg-[#361628]/90 px-5 py-2 text-xs font-semibold text-[#ffe8a3]"
            >
              {errorMsg}
            </div>
          )}

          {/* STEP 1: ENVELOPE (exact Lunamur layout) */}
          {step === 'envelope' && (
            <section className="flex w-full flex-col items-center text-center">
              <p className="mb-8 font-[family-name:var(--font-hand)] text-3xl text-[#f5effc]/90 sm:text-4xl">
                {t.whoIsItFor}
              </p>

              <InteractiveEnvelope
                recipientText={recipientName}
                onNameChange={(val) => {
                  setRecipientName(val);
                  if (errorMsg) setErrorMsg(null);
                }}
                monogramChar={recipientName || 'N'}
                namePlaceholder="Name"
                sealColor={sealColor}
                size="stage"
                editableName
                isRtl={isRtl}
              />

              <p className="mt-8 font-[family-name:var(--font-hand)] text-2xl text-[#e9e0f5]/85">
                {t.tapLineHint}
              </p>

              {/* 4 Circular Theme Swatches */}
              <div className="mt-7 flex items-center justify-center gap-3.5">
                {THEME_ORDER.map((key) => {
                  const p = THEME_PALETTES[key];
                  const active = theme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label={p.label}
                      aria-pressed={active}
                      onClick={() => handleSelectTheme(key)}
                      className={`h-11 w-11 cursor-pointer rounded-full border-2 transition-transform hover:scale-105 ${
                        active
                          ? 'scale-110 border-[#faf6ee] shadow-[0_0_0_3px_rgba(255,255,255,0.22)]'
                          : 'border-[#faf6ee]/25'
                      }`}
                      style={{ background: p.swatch }}
                    />
                  );
                })}
              </div>

              {/* Music in the background */}
              <p className="mt-8 text-xs font-semibold text-[#e6dcf5]/85">{t.musicHeading}</p>
              <div role="radiogroup" aria-label={t.musicHeading} className="mt-3 flex flex-wrap justify-center gap-2">
                {(
                  [
                    { id: 'birthday', label: t.musicBirthday },
                    { id: 'love', label: t.musicLove },
                    { id: 'none', label: t.musicNone },
                  ] as { id: MusicChoice; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={music === item.id}
                    onClick={() => handleSelectMusic(item.id)}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      music === item.id
                        ? 'border-[#221d4a] bg-[#faf6ee] text-[#221d4a] shadow-[0_2px_0_#221d4a]'
                        : 'border-[#faf6ee]/30 bg-white/10 text-[#faf6ee] hover:bg-white/20'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!recipientName.trim()) {
                    setErrorMsg('Please write their name on the envelope first.');
                    return;
                  }
                  setErrorMsg(null);
                  setStep('letter');
                }}
                className="story-btn-gold mt-8 cursor-pointer rounded-full px-14 py-3.5 text-base font-bold whitespace-nowrap shrink-0"
              >
                {t.openEnvelopeBtn}
              </button>
            </section>
          )}

          {/* STEP 2: LETTER PAPER SHEET */}
          {step === 'letter' && (
            <section className="flex w-full max-w-[540px] flex-col items-center">
              <div className="paper-texture relative w-full rounded-[14px] border border-[#221d4a]/25 p-7 text-[#241f48] shadow-[0_24px_60px_rgba(8,6,22,0.5)] sm:p-10">
                {/* Subtle horizontal fold crease line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[#221d4a]/12 to-transparent"
                />

                <div className="flex flex-wrap items-baseline gap-2 border-b border-dashed border-[#221d4a]/15 pb-3">
                  <input
                    type="text"
                    aria-label="Greeting"
                    value={greeting}
                    onChange={(e) => setGreeting(e.target.value)}
                    className={`w-24 bg-transparent text-2xl text-[#39317f] focus:outline-none ${fontClass}`}
                  />
                  <span className={`text-2xl font-semibold text-[#221d4a] ${fontClass}`}>
                    {recipientName.trim() || 'Name'},
                  </span>
                </div>

                <textarea
                  rows={9}
                  aria-label="Letter body"
                  value={body}
                  onChange={(e) => {
                    setBody(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={t.writeLetterPlaceholder}
                  className={`mt-4 w-full resize-none bg-transparent text-2xl leading-[1.6] text-[#221d4a] placeholder:text-[#8c84a8] focus:outline-none ${fontClass}`}
                />

                <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#221d4a]/15 pt-3">
                  <span className="font-mono text-xs tabular-nums text-[#726a94]">
                    {body.length} / 5500
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="text-[#5e5680]">—</span>
                    <input
                      type="text"
                      aria-label="Your name"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder={t.yourNamePlaceholder}
                      className={`w-32 border-b border-dashed border-[#221d4a]/30 bg-transparent text-right text-xl text-[#221d4a] placeholder:text-[#8c84a8] focus:border-[#39317f] focus:outline-none ${fontClass}`}
                    />
                  </div>
                </div>
              </div>

              {/* Handwriting toggles right beneath paper */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {FONT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFont(opt.id)}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                      font === opt.id
                        ? 'border-[#221d4a] bg-[#faf6ee] text-[#221d4a]'
                        : 'border-[#faf6ee]/25 bg-white/10 text-[#faf6ee] hover:bg-white/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (body.trim().length < 10) {
                    setErrorMsg('Please write at least a short sentence (10+ characters).');
                    return;
                  }
                  setErrorMsg(null);
                  setStep('galaxy');
                }}
                className="story-btn-gold mt-7 cursor-pointer rounded-full px-12 py-3.5 text-base font-bold whitespace-nowrap shrink-0"
              >
                {t.nextGalaxyBtn}
              </button>
            </section>
          )}

          {/* STEP 3: GALAXY & PHOTO PORTRAIT */}
          {step === 'galaxy' && (
            <section className="flex w-full max-w-lg flex-col items-center text-center">
              <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[#faf6ee]">
                {t.galaxyStudioTitle}
              </h1>
              <p className="mt-2 text-sm text-[#e6dcf5]/85">{t.galaxyStudioHint}</p>

              {/* Photo uploader card */}
              <div className="mt-7 w-full rounded-[24px] border border-[#faf6ee]/25 bg-white/10 p-7 backdrop-blur-sm">
                {photoUrl ? (
                  <div className="flex flex-col items-center gap-4">
                    <img
                      src={photoUrl}
                      alt="Uploaded portrait preview"
                      referrerPolicy="no-referrer"
                      className="h-40 w-40 rounded-full border-2 border-[#f4c96b] object-cover shadow-[0_0_30px_rgba(244,201,107,0.35)]"
                    />
                    <div className="flex items-center gap-3">
                      <label className="story-btn-ghost cursor-pointer rounded-full px-5 py-2 text-xs font-bold">
                        <span>{t.changePhotoBtn}</span>
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPhotoUrl(undefined)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#faf6ee]/30 px-4 py-2 text-xs text-[#faf6ee] hover:bg-white/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#faf6ee]/40 px-6 py-10 transition-colors hover:bg-white/5">
                    <ImagePlus className="h-9 w-9 text-[#f4c96b]" />
                    <span className="mt-3 text-base font-bold text-[#faf6ee]">{t.addPhotoBtn}</span>
                    <span className="mt-1 text-xs text-[#e0d6f2]/80">{t.galaxyNoPhotoHint}</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                )}

                <input
                  type="text"
                  aria-label="Subtitle or caption"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Optional caption below the portrait…"
                  className="mt-5 w-full rounded-full border border-[#faf6ee]/25 bg-black/25 px-5 py-2.5 text-center text-sm text-[#faf6ee] placeholder:text-[#c9bfe2] focus:border-[#f4c96b] focus:outline-none"
                />
              </div>

              {/* Finale style selector */}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {(Object.keys(FINALE_LABELS) as FinaleType[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFinale(key)}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                      finale === key
                        ? 'border-[#221d4a] bg-[#faf6ee] text-[#221d4a]'
                        : 'border-[#faf6ee]/25 bg-white/10 text-[#faf6ee] hover:bg-white/20'
                    }`}
                  >
                    {FINALE_LABELS[key].title}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCreateFree}
                className="story-btn-gold mt-8 cursor-pointer rounded-full px-14 py-3.5 text-base font-bold whitespace-nowrap shrink-0"
              >
                {t.createFreeLinkBtn}
              </button>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
