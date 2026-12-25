import type { MusicChoice } from '../utils/musicBox';

export type OccasionType = 'love' | 'birthday' | 'custom' | 'gratitude';

export type HandwritingFont = 'ruqaa' | 'amiri' | 'sans';

export type AtmosphereTheme = 'indigo' | 'plum' | 'emerald' | 'midnight';

export type SealColor = 'indigo' | 'crimson' | 'gold' | 'emerald';

export type FinaleType = 'galaxy' | 'hearts' | 'constellation' | 'candles';

export type LanguageCode = 'en' | 'ar' | 'fr';

export interface LetterReply {
  message: string;
  sentAt: string;
}

export interface LetterRecord {
  id: string;
  recipientName: string;
  senderName: string;
  greeting?: string;
  envelopeSubtitle: string;
  occasion: OccasionType;
  body: string;
  font: HandwritingFont;
  theme: AtmosphereTheme;
  sealColor: SealColor;
  finale: FinaleType;
  music?: MusicChoice;
  photoUrl?: string;
  photoCaption?: string;
  createdAt: string;
  openedAt?: string;
  openCount: number;
  reply?: LetterReply;
  isDemo?: boolean;
}

export interface LetterInput {
  recipientName: string;
  senderName: string;
  envelopeSubtitle: string;
  occasion: OccasionType;
  body: string;
  font: HandwritingFont;
  theme: AtmosphereTheme;
  sealColor: SealColor;
  finale: FinaleType;
  music?: MusicChoice;
  photoUrl?: string;
  photoCaption?: string;
}

export interface ThemePalette {
  id: AtmosphereTheme;
  label: string;
  slug: string;
  bgFrom: string;
  bgMid: string;
  bgTo: string;
  glow: string;
  particle: string;
  accent: string;
  defaultSeal: SealColor;
  swatch: string;
}

export interface SealPalette {
  id: SealColor;
  label: string;
  outer: string;
  inner: string;
  highlight: string;
  text: string;
}

export const THEME_PALETTES: Record<AtmosphereTheme, ThemePalette> = {
  plum: {
    id: 'plum',
    label: 'Night Rose',
    slug: 'night_rose',
    bgFrom: '#1f0d1b',
    bgMid: '#3a1a31',
    bgTo: '#120710',
    glow: 'rgba(218, 120, 158, 0.28)',
    particle: '#fde8ef',
    accent: '#f4c96b',
    defaultSeal: 'crimson',
    swatch: 'radial-gradient(circle at 35% 35%, #692849, #1c0b18)',
  },
  indigo: {
    id: 'indigo',
    label: 'Starry Night',
    slug: 'starry',
    bgFrom: '#0c112b',
    bgMid: '#1f2857',
    bgTo: '#070a1c',
    glow: 'rgba(155, 165, 255, 0.28)',
    particle: '#f4e8d1',
    accent: '#f4c96b',
    defaultSeal: 'indigo',
    swatch: 'radial-gradient(circle at 35% 35%, #37468c, #0a0e24)',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    slug: 'emerald',
    bgFrom: '#091f1a',
    bgMid: '#163d33',
    bgTo: '#05120f',
    glow: 'rgba(116, 206, 174, 0.24)',
    particle: '#f3ebd0',
    accent: '#f4c96b',
    defaultSeal: 'emerald',
    swatch: 'radial-gradient(circle at 35% 35%, #236857, #071713)',
  },
  midnight: {
    id: 'midnight',
    label: 'Gold Hour',
    slug: 'gold_hour',
    bgFrom: '#1f160c',
    bgMid: '#432b16',
    bgTo: '#120c06',
    glow: 'rgba(244, 184, 96, 0.26)',
    particle: '#fff1d6',
    accent: '#f4c96b',
    defaultSeal: 'gold',
    swatch: 'radial-gradient(circle at 35% 35%, #8f5823, #171007)',
  },
};

export const SEAL_PALETTES: Record<SealColor, SealPalette> = {
  indigo: {
    id: 'indigo',
    label: 'Indigo',
    outer: '#2d2468',
    inner: '#4c3f99',
    highlight: '#7a6cc4',
    text: '#f5efe6',
  },
  crimson: {
    id: 'crimson',
    label: 'Rose Wax',
    outer: '#7a2540',
    inner: '#b53f64',
    highlight: '#d66e8f',
    text: '#fceef2',
  },
  gold: {
    id: 'gold',
    label: 'Antique Gold',
    outer: '#8a6219',
    inner: '#c69531',
    highlight: '#ebd07e',
    text: '#221d4a',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    outer: '#114437',
    inner: '#21705c',
    highlight: '#45a088',
    text: '#f5f0e2',
  },
};

export const OCCASION_LABELS: Record<OccasionType, string> = {
  love: 'Love',
  birthday: 'Birthday',
  custom: 'Custom',
  gratitude: 'Thank you',
};

export const FINALE_LABELS: Record<FinaleType, { title: string; subtitle: string }> = {
  galaxy: {
    title: 'Galaxy of love',
    subtitle: 'Spin the galaxy of “I love you” — tap once to gather it into a glowing portrait.',
  },
  hearts: {
    title: 'Heart portrait',
    subtitle: 'Hundreds of glowing hearts drift across the sky and converge around their name.',
  },
  constellation: {
    title: 'Night sky',
    subtitle: 'A custom constellation draws luminous lines between the stars you share.',
  },
  candles: {
    title: 'Birthday candles',
    subtitle: 'Warm flickering candles they can tap to blow out and scatter sparks.',
  },
};

export const FONT_OPTIONS: { id: HandwritingFont; label: string; className: string }[] = [
  { id: 'ruqaa', label: 'Script', className: 'font-[family-name:var(--font-hand)]' },
  { id: 'amiri', label: 'Classic', className: 'font-[family-name:var(--font-display)]' },
  { id: 'sans', label: 'Clean', className: 'font-[family-name:var(--font-sans)]' },
];
