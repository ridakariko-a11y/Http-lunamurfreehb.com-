import { useState } from 'react';
import { SEAL_PALETTES, type SealColor } from '../types/letter';

interface InteractiveEnvelopeProps {
  recipientText: string;
  subtitle?: string;
  monogramChar?: string;
  sealColor?: SealColor;
  size?: 'hero' | 'stage' | 'mini';
  idleFloat?: boolean;
  cracked?: boolean;
  editableName?: boolean;
  onNameChange?: (name: string) => void;
  namePlaceholder?: string;
  onCrack?: () => void;
  ariaLabel?: string;
  isRtl?: boolean;
}

export function InteractiveEnvelope({
  recipientText,
  subtitle,
  monogramChar,
  sealColor = 'indigo',
  size = 'hero',
  idleFloat = false,
  cracked: controlledCracked,
  editableName = false,
  onNameChange,
  namePlaceholder = 'Name',
  onCrack,
  ariaLabel = 'Open this envelope',
  isRtl = false,
}: InteractiveEnvelopeProps) {
  const [internalCracked, setInternalCracked] = useState(false);
  const isCracked = controlledCracked ?? internalCracked;
  const palette = SEAL_PALETTES[sealColor];
  const initial = (monogramChar || recipientText || 'L').trim().slice(0, 1).toUpperCase() || 'L';

  const handlePress = () => {
    if (editableName || isCracked) return;
    if (controlledCracked === undefined) {
      setInternalCracked(true);
    }
    onCrack?.();
  };

  const dims =
    size === 'hero'
      ? 'w-[280px] h-[194px] sm:w-[336px] sm:h-[228px]'
      : size === 'stage'
      ? 'w-[300px] h-[208px] sm:w-[388px] sm:h-[264px]'
      : 'w-[210px] h-[144px]';

  const sealDims =
    size === 'hero'
      ? 'h-16 w-16 text-2xl'
      : size === 'stage'
      ? 'h-18 w-18 text-2xl sm:h-20 sm:w-20 sm:text-3xl'
      : 'h-11 w-11 text-base';

  const handFontClass = isRtl
    ? 'font-[family-name:var(--font-hand-rtl)]'
    : 'font-[family-name:var(--font-hand)]';

  const ContainerTag = editableName ? 'div' : 'button';

  return (
    <ContainerTag
      type={editableName ? undefined : 'button'}
      onClick={editableName ? undefined : handlePress}
      aria-label={editableName ? undefined : ariaLabel}
      className={`group relative block ${dims} select-none ${
        editableName ? '' : 'cursor-pointer'
      } focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#39317f] ${
        idleFloat && !isCracked ? 'animate-envelope-idle' : ''
      }`}
      style={{ perspective: '1000px' }}
    >
      {/* Subtle drop shadow beneath envelope */}
      <div
        aria-hidden="true"
        className="absolute inset-x-5 -bottom-4 h-7 rounded-full bg-[#1a153a]/28 blur-xl transition-transform duration-300 group-hover:scale-105"
      />

      {/* Envelope body with paper texture */}
      <div className="paper-texture relative h-full w-full overflow-visible rounded-[10px] border border-[#221d4a]/25 shadow-[0_14px_34px_rgba(18,14,44,0.22)] transition-transform duration-200 group-hover:scale-[1.01]">
        {/* Inner paper sheen peeking when flap lifts */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-3 top-2 bottom-2 rounded-sm border border-[#221d4a]/12 bg-[#fffdf9] transition-transform duration-500 ${
            isCracked ? '-translate-y-4' : 'translate-y-0'
          }`}
        />

        {/* Postage sparkle stamp */}
        {size === 'hero' && (
          <div
            aria-hidden="true"
            className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center border border-dashed border-[#39317f]/30 bg-white/60 text-xs text-[#39317f]"
          >
            ✦
          </div>
        )}

        {/* Lower & side diagonal folds */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 270"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full rounded-[10px]"
        >
          <polygon points="0,270 200,136 400,270" fill="#eeeae2" opacity="0.92" />
          <polygon points="0,0 200,142 0,270" fill="#e8e3da" opacity="0.45" />
          <polygon points="400,0 200,142 400,270" fill="#e8e3da" opacity="0.45" />
          <polyline
            points="0,270 200,136 400,270"
            fill="none"
            stroke="#221d4a"
            strokeOpacity="0.12"
            strokeWidth="1.2"
          />
          <polyline
            points="0,0 200,144 400,0"
            fill="none"
            stroke="#221d4a"
            strokeOpacity="0.14"
            strokeWidth="1.2"
          />
        </svg>

        {/* Animated top flap */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[55%] ${
            isCracked ? 'animate-flap-open' : ''
          }`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <svg
            viewBox="0 0 400 152"
            preserveAspectRatio="none"
            className="h-full w-full drop-shadow-[0_2px_3px_rgba(34,29,74,0.12)]"
          >
            <polygon points="0,0 400,0 200,150" fill="#f9f7f2" />
            <polyline
              points="0,0 200,150 400,0"
              fill="none"
              stroke="#221d4a"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* Realistic sculpted wax seal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[48%] z-20 -translate-x-1/2 -translate-y-1/2"
        >
          {!isCracked ? (
            <div
              className={`relative flex ${sealDims} items-center justify-center rounded-full border border-black/25 font-[family-name:var(--font-display)] font-semibold shadow-[0_7px_16px_rgba(16,12,38,0.36),inset_0_3px_5px_rgba(255,255,255,0.28),inset_0_-3px_6px_rgba(0,0,0,0.26)] transition-transform duration-200 ${
                editableName ? '' : 'group-hover:scale-105'
              }`}
              style={{
                background: `radial-gradient(circle at 30% 26%, ${palette.highlight}, ${palette.inner} 48%, ${palette.outer} 100%)`,
                color: palette.text,
              }}
            >
              <span
                className="pointer-events-none absolute inset-1.5 rounded-full border opacity-55"
                style={{ borderColor: palette.text }}
              />
              <span className="relative leading-none drop-shadow-sm">{initial}</span>
            </div>
          ) : (
            <div className={`relative ${sealDims}`}>
              <div
                className="animate-crack-left absolute inset-0 flex items-center justify-center rounded-full font-[family-name:var(--font-display)] font-semibold shadow-md"
                style={{
                  clipPath: 'polygon(0 0, 54% 0, 44% 52%, 58% 100%, 0 100%)',
                  background: `radial-gradient(circle at 30% 26%, ${palette.highlight}, ${palette.inner} 48%, ${palette.outer} 100%)`,
                  color: palette.text,
                }}
              >
                {initial}
              </div>
              <div
                className="animate-crack-right absolute inset-0 flex items-center justify-center rounded-full font-[family-name:var(--font-display)] font-semibold shadow-md"
                style={{
                  clipPath: 'polygon(54% 0, 100% 0, 100% 100%, 58% 100%, 44% 52%)',
                  background: `radial-gradient(circle at 30% 26%, ${palette.highlight}, ${palette.inner} 48%, ${palette.outer} 100%)`,
                  color: palette.text,
                }}
              >
                {initial}
              </div>
            </div>
          )}
        </div>

        {/* Name line directly on the envelope paper (editable in Studio!) */}
        <div
          className={`absolute inset-x-6 z-30 text-center ${
            size === 'mini' ? 'bottom-3' : 'bottom-4 sm:bottom-5'
          }`}
        >
          {editableName ? (
            <div className="mx-auto max-w-[200px]">
              <input
                type="text"
                aria-label="Recipient name on envelope"
                value={recipientText}
                onChange={(e) => onNameChange?.(e.target.value)}
                placeholder={namePlaceholder}
                className={`w-full border-b border-dashed border-[#221d4a]/40 bg-transparent pb-0.5 text-center text-3xl font-medium text-[#3b335c] placeholder:text-[#7c7399]/75 focus:border-[#39317f] focus:outline-none ${handFontClass}`}
              />
            </div>
          ) : (
            <>
              <p
                className={`${handFontClass} text-[#2e2755] ${
                  size === 'hero'
                    ? 'text-3xl sm:text-4xl'
                    : size === 'stage'
                    ? 'text-4xl sm:text-5xl'
                    : 'text-xl'
                }`}
              >
                {recipientText}
              </p>
              {subtitle && size !== 'mini' && (
                <p className="mt-0.5 text-xs text-[#645d82]">{subtitle}</p>
              )}
            </>
          )}
        </div>
      </div>
    </ContainerTag>
  );
}
