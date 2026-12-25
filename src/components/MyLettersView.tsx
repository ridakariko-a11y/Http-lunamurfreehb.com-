import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, MailOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { FINALE_LABELS, OCCASION_LABELS, type LanguageCode, type LetterRecord } from '../types/letter';
import { COPY } from '../utils/i18n';
import { buildShareUrl } from '../utils/letterStore';

interface MyLettersViewProps {
  lang: LanguageCode;
  letters: LetterRecord[];
  onCreate: () => void;
  onOpenLetter: (letter: LetterRecord) => void;
  onEditLetter: (letter: LetterRecord) => void;
  onDeleteLetter: (id: string) => void;
}

export function MyLettersView({
  lang,
  letters,
  onCreate,
  onOpenLetter,
  onEditLetter,
  onDeleteLetter,
}: MyLettersViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const t = COPY[lang];

  const handleCopy = async (letter: LetterRecord) => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(letter));
      setCopiedId(letter.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-bold text-[#39317f]">
            {t.myLetters}
          </h1>
          <p className="mt-1.5 text-sm text-[#4e4672]">{t.knowSub}</p>
        </div>

        <button
          type="button"
          onClick={onCreate}
          className="story-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t.heroCta}</span>
        </button>
      </div>

      {letters.length === 0 ? (
        <div className="story-card rounded-[26px] p-12 text-center">
          <Mail className="mx-auto h-10 w-10 text-[#534c78]" />
          <p className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold text-[#221d4a]">
            No emotions yet
          </p>
          <button
            type="button"
            onClick={onCreate}
            className="story-btn-primary mt-6 cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold"
          >
            {t.heroCta}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {letters.map((letter) => (
            <article key={letter.id} className="story-card rounded-[22px] p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5f5785]">
                    <span>{OCCASION_LABELS[letter.occasion]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{FINALE_LABELS[letter.finale].title}</span>
                    {letter.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Demo</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#221d4a]">
                    For {letter.recipientName}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-[#4e4672]">{letter.body}</p>

                  <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#39317f]">
                    {letter.openCount > 0 ? (
                      <>
                        <MailOpen className="h-4 w-4" />
                        <span>Opened ({letter.openCount})</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4 text-[#6d6491]" />
                        <span className="text-[#6d6491]">Waiting to be opened</span>
                      </>
                    )}
                  </div>

                  {letter.reply && (
                    <div className="mt-3.5 rounded-xl border border-[#221d4a]/15 bg-[#eae4fa]/70 px-4 py-2.5 text-sm text-[#221d4a]">
                      <span className="font-bold text-[#39317f]">Reply: </span>“{letter.reply.message}”
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenLetter(letter)}
                    className="story-btn-gold inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(letter)}
                    aria-label={`Copy link for ${letter.recipientName}`}
                    className="story-btn-ghost inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    {copiedId === letter.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId === letter.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditLetter(letter)}
                    aria-label={`Edit ${letter.recipientName}`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#221d4a]/25 bg-white text-[#221d4a] hover:bg-[#f5f2fd]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLetter(letter.id)}
                    aria-label={`Delete ${letter.recipientName}`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#a4263b]/30 bg-white text-[#a4263b] hover:bg-[#fdf2f4]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
