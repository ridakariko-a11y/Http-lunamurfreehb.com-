import type { LetterInput, LetterRecord, OccasionType } from '../types/letter';

export interface ValidationResult {
  valid: boolean;
  errors: {
    recipientName?: string;
    body?: string;
    senderName?: string;
  };
}

export const STORAGE_KEY = 'qamariya_letters_v1';

export function validateLetterInput(input: Pick<LetterInput, 'recipientName' | 'body' | 'senderName'>): ValidationResult {
  const errors: ValidationResult['errors'] = {};
  const trimmedRecipient = input.recipientName.trim();
  const trimmedBody = input.body.trim();
  const trimmedSender = input.senderName.trim();

  if (trimmedRecipient.length === 0) {
    errors.recipientName = 'يرجى كتابة اسم المستلم الذي سيظهر على الظرف.';
  } else if (trimmedRecipient.length > 48) {
    errors.recipientName = 'اسم المستلم يجب ألا يتجاوز 48 حرفاً.';
  }

  if (trimmedBody.length < 10) {
    errors.body = 'يرجى كتابة رسالة لا تقل عن 10 أحرف لتصل بمشاعرها الكاملة.';
  } else if (trimmedBody.length > 2500) {
    errors.body = 'نص الرسالة طويل جداً (الحد الأقصى 2500 حرف).';
  }

  if (trimmedSender.length > 40) {
    errors.senderName = 'اسم المرسل يجب ألا يتجاوز 40 حرفاً.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateLetterId(randomValue: number = Math.random()): string {
  const stamp = Date.now().toString(36).slice(-4);
  const rand = Math.floor(randomValue * 36 * 36 * 36 * 36)
    .toString(36)
    .padStart(4, '0');
  return `q-${stamp}${rand}`;
}

export function splitLetterParagraphs(body: string): string[] {
  return body
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function getSealMonogram(senderName: string): string {
  const cleaned = senderName.trim();
  if (!cleaned) {
    return 'ق';
  }
  return Array.from(cleaned)[0];
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(encoded: string): Uint8Array {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLength));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export interface CompactLetterPayload {
  id: string;
  r: string; // recipientName
  s: string; // senderName
  e: string; // envelopeSubtitle
  o: OccasionType;
  b: string; // body
  f: LetterRecord['font'];
  t: LetterRecord['theme'];
  w: LetterRecord['sealColor'];
  x: LetterRecord['finale'];
  c?: string; // photoCaption
}

export function encodeLetterPayload(letter: LetterRecord): string {
  const payload: CompactLetterPayload = {
    id: letter.id,
    r: letter.recipientName,
    s: letter.senderName,
    e: letter.envelopeSubtitle,
    o: letter.occasion,
    b: letter.body,
    f: letter.font,
    t: letter.theme,
    w: letter.sealColor,
    x: letter.finale,
    c: letter.photoCaption,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeLetterPayload(encoded: string): LetterRecord | null {
  try {
    if (!encoded || encoded.length > 16000) {
      return null;
    }
    const bytes = base64UrlToBytes(encoded);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<CompactLetterPayload>;
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.r !== 'string' || typeof parsed.b !== 'string') {
      return null;
    }
    return {
      id: parsed.id,
      recipientName: parsed.r,
      senderName: typeof parsed.s === 'string' ? parsed.s : '',
      envelopeSubtitle: typeof parsed.e === 'string' ? parsed.e : 'رسالة خاصة لك',
      occasion: parsed.o ?? 'love',
      body: parsed.b,
      font: parsed.f ?? 'ruqaa',
      theme: parsed.t ?? 'indigo',
      sealColor: parsed.w ?? 'indigo',
      finale: parsed.x ?? 'galaxy',
      photoCaption: typeof parsed.c === 'string' ? parsed.c : undefined,
      createdAt: new Date().toISOString(),
      openCount: 0,
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(letter: LetterRecord, origin: string = ''): string {
  const base = origin || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');
  const encoded = encodeLetterPayload(letter);
  return `${base}#/l/${letter.id}?d=${encoded}`;
}

export function parseHashRoute(hash: string): { view: 'home' | 'create' | 'letters' | 'viewer' | 'python'; letterId?: string; encodedData?: string; templateId?: string } {
  const clean = hash.replace(/^#/, '');
  if (!clean || clean === '/' || clean === '/home') {
    return { view: 'home' };
  }
  if (clean.startsWith('/create')) {
    const queryIndex = clean.indexOf('?');
    if (queryIndex !== -1) {
      const params = new URLSearchParams(clean.slice(queryIndex + 1));
      return { view: 'create', templateId: params.get('template') ?? undefined };
    }
    return { view: 'create' };
  }
  if (clean.startsWith('/letters')) {
    return { view: 'letters' };
  }
  if (clean.startsWith('/python')) {
    return { view: 'python' };
  }
  if (clean.startsWith('/l/')) {
    const rest = clean.slice(3);
    const [rawId, query] = rest.split('?');
    const params = new URLSearchParams(query ?? '');
    return {
      view: 'viewer',
      letterId: decodeURIComponent(rawId || ''),
      encodedData: params.get('d') ?? undefined,
    };
  }
  return { view: 'home' };
}

export function formatArabicDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'اليوم';
  }
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function loadLettersFromStorage(seedLetters: LetterRecord[]): LetterRecord[] {
  if (typeof window === 'undefined') {
    return seedLetters;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedLetters));
      return seedLetters;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return seedLetters;
    }
    return parsed as LetterRecord[];
  } catch {
    return seedLetters;
  }
}

export function saveLettersToStorage(letters: LetterRecord[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(letters));
  } catch {
    // Storage quota exceeded (e.g., large photo) — ignore safely
  }
}
