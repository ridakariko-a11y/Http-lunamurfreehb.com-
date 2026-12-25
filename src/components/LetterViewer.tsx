import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Copy, RotateCcw, Send, Volume2, VolumeX, X } from 'lucide-react';
import { FONT_OPTIONS, THEME_PALETTES, type LanguageCode, type LetterRecord } from '../types/letter';
import { COPY } from '../utils/i18n';
import { musicBox } from '../utils/musicBox';
import { buildShareUrl, splitLetterParagraphs } from '../utils/letterStore';
import { InteractiveEnvelope } from './InteractiveEnvelope';
import { FinaleCanvas, type FinaleCanvasHandle } from './FinaleCanvas';

interface LetterViewerProps {
  lang: LanguageCode;
  letter: LetterRecord;
  onMarkOpened: (letterId: string) => void;
  onSendReply: (letterId: string, replyMessage: string) => void;
  onEditCopy: (letter: LetterRecord) => void;
  onBack: () => void;
}

type Stage = 'intro' | 'envelope' | 'letter' | 'finale';

export function LetterViewer({
  lang,
  letter,
  onMarkOpened,
  onSendReply,
  onEditCopy,
  onBack,
}: LetterViewerProps) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const [stage, setStage] = useState<Stage>('intro');
  const [cracked, setCracked] = useState(false);
  const [revealedWords, setRevealedWords] = useState(0);
  const [muted, setMuted] = useState(false);
  const [galaxyFormed, setGalaxyFormed] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [sharedToast, setSharedToast] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySubmitted, setReplySubmitted] = useState<string | null>(letter.reply?.message ?? null);

  const canvasHandleRef = useRef<FinaleCanvasHandle | null>(null);
  const openedOnceRef = useRef(false);

  const paragraphs = splitLetterParagraphs(letter.body);
  const totalWords = paragraphs.reduce((sum, p) => sum + p.split(/\s+/).length, 0);
  const palette = THEME_PALETTES[letter.theme];
  const fontClass =
    letter.font === 'ruqaa'
      ? isRtl
        ? 'font-[family-name:var(--font-hand-rtl)]'
        : 'font-[family-name:var(--font-hand)]'
      : FONT_OPTIONS.find((f) => f.id === letter.font)?.className ?? '';

  useEffect(() => {
    if (!openedOnceRef.current) {
      openedOnceRef.current = true;
      onMarkOpened(letter.id);
    }
    return () => musicBox.stop();
  }, [letter.id, onMarkOpened]);

  useEffect(() => {
    if (stage !== 'intro') return;
    const timer = window.setTimeout(() => setStage('envelope'), 1600);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'letter') return;
    if (revealedWords >= totalWords) return;
    const timer = window.setTimeout(() => {
      setRevealedWords((prev) => Math.min(totalWords, prev + 2));
    }, 90);
    return () => window.clearTimeout(timer);
  }, [stage, revealedWords, totalWords]);

  const handleCrackEnvelope = () => {
    if (cracked) return;
    setCracked(true);
    musicBox.playCrackChime();
    if (!muted && letter.music && letter.music !== 'none') {
      musicBox.start(letter.music);
    }
    window.setTimeout(() => {
      setStage('letter');
      setRevealedWords(1);
    }, 760);
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      if (next) musicBox.stop();
      else if (letter.music && letter.music !== 'none') musicBox.start(letter.music);
      return next;
    });
  };

  const handleReplay = () => {
    musicBox.stop();
    setCracked(false);
    setRevealedWords(0);
    setGalaxyFormed(false);
    setReplyOpen(false);
    setStage('intro');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(letter));
      setSharedToast(true);
      window.setTimeout(() => setSharedToast(false), 2200);
    } catch {
      setSharedToast(false);
    }
  };

  const handleReplySubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = replyDraft.trim();
    if (clean.length < 2) {
      setReplyError('Please write a short reply.');
      return;
    }
    setReplyError(null);
    setReplySubmitted(clean);
    setReplyDraft('');
    onSendReply(letter.id, clean);
  };

  let runningWordIdx = 0;

  // FULL-VIEWPORT IMMERSIVE FINALE STAGE (exact Lunamur!)
  if (stage === 'finale') {
    return (
      <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#03040d]">
        <FinaleCanvas
          ref={canvasHandleRef}
          finale={letter.finale}
          theme={letter.theme}
          recipientName={letter.recipientName}
          photoUrl={letter.photoUrl}
          caption={letter.photoCaption}
          fullViewport
          onFormedChange={setGalaxyFormed}
        />

        {/* Top floating controls */}
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-5 py-5 sm:px-7">
          <button
            type="button"
            onClick={() => {
              musicBox.stop();
              onBack();
            }}
            className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#221d4a] bg-[#faf6ee] px-4 py-1.5 text-xs font-bold text-[#221d4a] shadow-[0_2px_0_#221d4a] hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{letter.isDemo ? t.demoBack : t.brand}</span>
          </button>

          <div className="pointer-events-auto flex items-center gap-2">
            {letter.music && letter.music !== 'none' && (
              <button
                type="button"
                aria-label={muted ? 'Unmute music' : 'Mute music'}
                onClick={handleToggleMute}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#faf6ee]/25 bg-black/35 text-[#faf6ee] backdrop-blur-sm hover:bg-white/20"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#faf6ee]/25 bg-black/35 px-3.5 py-1.5 text-xs font-medium text-[#faf6ee] backdrop-blur-sm hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={() => {
                musicBox.stop();
                onEditCopy(letter);
              }}
              className="story-btn-gold cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap shrink-0"
            >
              {t.copyEditBtn}
            </button>
          </div>
        </div>

        {/* Center whisper hint + Tap! button (matches Lunamur exactly) */}
        <div className="pointer-events-none fixed inset-x-0 top-18 z-20 flex flex-col items-center gap-2 text-center">
          {!galaxyFormed ? (
            <>
              <span className="text-xs tracking-wide text-[#e8e1fa]/80">
                {letter.finale === 'candles' ? 'make a wish' : 'spin the galaxy'}
              </span>
              <button
                type="button"
                onClick={() => canvasHandleRef.current?.toggleForm()}
                className="pointer-events-auto cursor-pointer rounded-full border border-[#faf6ee]/45 bg-white/15 px-5 py-1.5 text-xs font-bold text-[#faf6ee] backdrop-blur-md transition-all hover:bg-white/25"
              >
                {letter.finale === 'candles' ? 'Blow out' : 'Tap!'}
              </button>
            </>
          ) : (
            <span className="text-xs tracking-wide text-[#e8e1fa]/75">
              {letter.finale === 'candles'
                ? 'tap to relight'
                : 'swipe sideways and it turns back into stars'}
            </span>
          )}
        </div>

        {/* Bottom centered action stack matching Lunamur: Share / Save it / Write a few words back */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 px-5 pb-6">
          <button
            type="button"
            onClick={handleShare}
            className="story-btn-gold pointer-events-auto flex w-full max-w-[290px] cursor-pointer items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-bold"
          >
            {sharedToast ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{sharedToast ? 'Link copied!' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => canvasHandleRef.current?.exportPng(`lunamora-${letter.recipientName}.png`)}
            className="pointer-events-auto w-full max-w-[290px] cursor-pointer rounded-full border border-[#faf6ee]/30 bg-[#10142e]/65 px-8 py-2.5 text-sm font-semibold text-[#faf6ee] backdrop-blur-md transition-colors hover:bg-[#1a2046]/80"
          >
            {t.saveItBtn}
          </button>

          <button
            type="button"
            onClick={() => setReplyOpen(true)}
            className="pointer-events-auto mt-0.5 cursor-pointer text-xs font-medium text-[#e4ddf5]/85 underline underline-offset-4 hover:text-white"
          >
            Write a few words back
          </button>
        </div>

        {/* Slide-up clean Reply Sheet */}
        {replyOpen && (
          <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 p-4 backdrop-blur-xs sm:items-center">
            <div className="story-card w-full max-w-md rounded-[26px] p-6 text-[#221d4a] sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                  {t.replyTitle}
                </h2>
                <button
                  type="button"
                  aria-label="Close reply"
                  onClick={() => setReplyOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#221d4a]/20 bg-white text-[#221d4a]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {replySubmitted && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#221d4a]/15 bg-[#eae4fa]/80 px-4 py-2.5 text-sm">
                  <Check className="h-4 w-4 shrink-0 text-[#39317f]" />
                  <span>“{replySubmitted}”</span>
                </div>
              )}
              <form onSubmit={handleReplySubmit} noValidate className="mt-4 flex flex-col gap-3">
                <input
                  type="text"
                  aria-label="Leave a reply"
                  value={replyDraft}
                  onChange={(e) => {
                    setReplyDraft(e.target.value);
                    if (replyError) setReplyError(null);
                  }}
                  placeholder={t.replyPlaceholder}
                  className="w-full rounded-full border-[1.5px] border-[#221d4a]/25 bg-white px-5 py-2.5 text-sm text-[#221d4a] focus:outline-none"
                />
                {replyError && (
                  <p role="alert" className="text-xs font-medium text-[#a4263b]">
                    {replyError}
                  </p>
                )}
                <button
                  type="submit"
                  className="story-btn-primary inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-2.5 text-sm font-bold"
                >
                  <Send className="h-4 w-4" />
                  <span>{t.replySend}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    );
  }

  return (
    <main
      className="relative flex min-h-screen flex-col overflow-hidden px-5 py-6 sm:px-8"
      style={{
        background: `radial-gradient(ellipse 68% 58% at 50% 42%, ${palette.bgMid}, ${palette.bgFrom} 58%, ${palette.bgTo} 100%)`,
      }}
    >
      {/* Floating snowflakes & starlight dots */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {[
          'top-[10%] left-[8%] text-xs opacity-70',
          'top-[22%] right-[12%] text-sm opacity-60',
          'top-[44%] left-[14%] text-[10px] opacity-65',
          'top-[62%] right-[10%] text-xs opacity-70',
          'top-[78%] left-[22%] text-sm opacity-55',
        ].map((cls, i) => (
          <span
            key={i}
            className={`animate-float-dust absolute text-white ${cls}`}
            style={{ animationDelay: `${i * 0.9}s` }}
          >
            {i % 2 === 0 ? '❄' : '✦'}
          </span>
        ))}
      </div>

      {/* Top controls */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            musicBox.stop();
            onBack();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#221d4a] bg-[#faf6ee] px-4 py-1.5 text-xs font-bold text-[#221d4a] shadow-[0_2px_0_#221d4a] hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{letter.isDemo ? t.demoBack : t.brand}</span>
        </button>

        <div className="flex items-center gap-2">
          {letter.music && letter.music !== 'none' && (
            <button
              type="button"
              aria-label={muted ? 'Unmute music' : 'Mute music'}
              onClick={handleToggleMute}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#faf6ee]/25 bg-white/10 text-[#faf6ee] hover:bg-white/20"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#faf6ee]/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#faf6ee] hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>
          <button
            type="button"
            onClick={() => {
              musicBox.stop();
              onEditCopy(letter);
            }}
            className="story-btn-gold cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap shrink-0"
          >
            {t.copyEditBtn}
          </button>
        </div>
      </div>

      {/* BEAT 1: STARRY INTRO CURTAIN */}
      {stage === 'intro' && (
        <section className="relative z-10 mx-auto my-auto flex max-w-md flex-col items-center py-20 text-center">
          <button
            type="button"
            onClick={() => setStage('envelope')}
            className="animate-ink-appear cursor-pointer text-center focus:outline-none"
          >
            <p className="font-[family-name:var(--font-hand)] text-5xl text-[#faf6ee] sm:text-6xl">
              {letter.recipientName},
            </p>
            <p className="mt-2 font-[family-name:var(--font-hand)] text-3xl text-[#e2dbf7]/90">
              {letter.envelopeSubtitle}
            </p>
            <span className="mt-8 inline-block rounded-full border border-[#faf6ee]/30 bg-white/10 px-5 py-1.5 text-xs font-medium text-[#faf6ee]">
              {t.skipLabel}
            </span>
          </button>
        </section>
      )}

      {/* BEAT 2: WAX-SEALED ENVELOPE */}
      {stage === 'envelope' && (
        <section className="relative z-10 mx-auto my-auto flex max-w-xl flex-col items-center py-14 text-center">
          <InteractiveEnvelope
            recipientText={letter.recipientName}
            monogramChar={letter.recipientName}
            sealColor={letter.sealColor}
            size="stage"
            idleFloat
            isRtl={isRtl}
            cracked={cracked}
            onCrack={handleCrackEnvelope}
            ariaLabel={`Open the emotion for ${letter.recipientName}`}
          />

          <button
            type="button"
            onClick={handleCrackEnvelope}
            className="mt-8 cursor-pointer font-[family-name:var(--font-hand)] text-3xl text-[#f4ecfc]/90 transition-opacity hover:opacity-75"
          >
            {t.openThisLabel}
          </button>
        </section>
      )}

      {/* BEAT 3: FOLDED PAPER UNFOLDS + WORD-BY-WORD INK */}
      {stage === 'letter' && (
        <section className="relative z-10 mx-auto my-auto flex w-full max-w-[560px] flex-col items-center py-10">
          <article className="paper-texture animate-unfold-paper relative w-full rounded-[14px] border border-[#221d4a]/20 p-8 text-[#241f48] shadow-[0_26px_70px_rgba(4,4,18,0.55)] sm:p-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-b from-[#221d4a]/10 via-white/70 to-[#221d4a]/8"
            />

            <p className={`text-3xl text-[#2b245c] ${fontClass}`}>
              {letter.greeting || `${letter.recipientName}.`}
            </p>

            <div className="mt-5 space-y-5">
              {paragraphs.map((para, pIdx) => {
                const words = para.split(/\s+/);
                return (
                  <p key={pIdx} className={`text-2xl leading-[1.6] text-[#221d4a] sm:text-[26px] ${fontClass}`}>
                    {words.map((word, wIdx) => {
                      const idx = runningWordIdx++;
                      const visible = idx < revealedWords;
                      return (
                        <span
                          key={wIdx}
                          className={`inline-block transition-all duration-300 ${
                            visible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-1 blur-[1px]'
                          }`}
                          style={{ marginInlineEnd: '0.26em' }}
                        >
                          {word}
                        </span>
                      );
                    })}
                  </p>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-[#221d4a]/15 pt-5">
              <p className={`text-2xl text-[#39317f] ${fontClass}`}>— {letter.senderName}</p>
              {revealedWords < totalWords && (
                <button
                  type="button"
                  onClick={() => setRevealedWords(totalWords)}
                  className="cursor-pointer text-xs font-semibold text-[#534c78] underline underline-offset-4 hover:text-[#221d4a]"
                >
                  Show all words
                </button>
              )}
            </div>
          </article>

          <button
            type="button"
            onClick={() => setStage('finale')}
            className="story-btn-gold mt-8 cursor-pointer rounded-full px-10 py-3 text-base font-bold whitespace-nowrap shrink-0"
          >
            {t.surpriseBtn}
          </button>
        </section>
      )}
    </main>
  );
}
