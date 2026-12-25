import type { LetterRecord } from '../types/letter';

export const DEMO_LETTERS: LetterRecord[] = [
  {
    id: 'demo-love',
    recipientName: 'Olivia',
    senderName: 'Daniyar',
    greeting: 'Dear',
    envelopeSubtitle: 'a letter for you',
    occasion: 'love',
    body: "You asked me to say it in a voice message. I really tried. I recorded it about ten times — and every time my voice shook, and I deleted it all.\n\nBecause one voice can't say it. It is far too little for what I feel for you.\n\nFrom the quiet mornings with coffee to the way you turn ordinary evenings into home, you are my favorite part of every single day.",
    font: 'ruqaa',
    theme: 'indigo',
    sealColor: 'indigo',
    finale: 'hearts',
    music: 'love',
    photoUrl: '/src/assets/images/memory_couple_sunset_1797963883933.jpg',
    photoCaption: 'two coffees and a quiet afternoon',
    createdAt: '2026-12-20T18:30:00.000Z',
    openedAt: '2026-12-20T19:02:00.000Z',
    openCount: 2,
    reply: {
      message: 'thank you 🤍 this is the sweetest gift ever',
      sentAt: '2026-12-20T19:06:00.000Z',
    },
    isDemo: true,
  },
  {
    id: 'demo-birthday',
    recipientName: 'Emma',
    senderName: 'Lucas',
    greeting: 'Happy birthday,',
    envelopeSubtitle: 'happy birthday',
    occasion: 'birthday',
    body: 'On your birthday, I wanted to give you something that does not fade like flowers or disappear under a hundred quick texts.\n\nMay this year feel calm when you need rest, bright when you chase new dreams, and full of people who love you honestly.\n\nClose your eyes, blow out the candles, and make a wish.',
    font: 'ruqaa',
    theme: 'plum',
    sealColor: 'crimson',
    finale: 'candles',
    music: 'birthday',
    photoUrl: '/src/assets/images/memory_birthday_candles_1797963884957.jpg',
    photoCaption: 'make a wish for the new year',
    createdAt: '2026-12-18T14:00:00.000Z',
    openCount: 0,
    isDemo: true,
  },
  {
    id: 'demo-custom',
    recipientName: 'Sophia',
    senderName: 'A.',
    greeting: 'Dear',
    envelopeSubtitle: 'I have an evening for you',
    occasion: 'custom',
    body: "I've been saving this invitation for a month.\n\nSo this is a real invitation: Saturday, seven in the evening, the rooftop with the whole city below. Just come — the rest is on me.",
    font: 'ruqaa',
    theme: 'emerald',
    sealColor: 'emerald',
    finale: 'constellation',
    music: 'love',
    photoUrl: '/src/assets/images/memory_rooftop_evening_1797963886711.jpg',
    photoCaption: 'Saturday, seven in the evening',
    createdAt: '2026-12-15T20:15:00.000Z',
    openCount: 1,
    openedAt: '2026-12-15T21:10:00.000Z',
    isDemo: true,
  },
];

export const DEMO_GALAXY_LETTER: LetterRecord = {
  id: 'demo-galaxy',
  recipientName: 'Olivia',
  senderName: 'Daniyar',
  greeting: 'Olivia.',
  envelopeSubtitle: 'a letter for you',
  occasion: 'love',
  body: "You asked me to say it in a voice message. I really tried. I recorded it about ten times — and every time my voice shook, and I deleted it all.\n\nBecause one voice can't say it. It is far too little for what I feel for you.\n\nSo I asked the whole world for help. Every language, every word there is about you.\n\nTap below. It's what I couldn't record.",
  font: 'ruqaa',
  theme: 'indigo',
  sealColor: 'indigo',
  finale: 'galaxy',
  music: 'love',
  photoUrl: '/src/assets/images/galaxy_sample_portrait_1797966923977.jpg',
  photoCaption: 'in every language on earth',
  createdAt: '2026-12-21T22:00:00.000Z',
  openCount: 0,
  isDemo: true,
};

export const QUICK_PARAGRAPHS: Record<LetterRecord['occasion'], string[]> = {
  love: [
    'Even when we are miles apart, you are still the first thought every morning.',
    'Thank you for turning ordinary moments into my favorite memories.',
  ],
  birthday: [
    'Wishing you a calm, glowing year filled with honest laughter and brave dreams.',
    'May every candle you blow out tonight bring you closer to what makes you smile.',
  ],
  custom: [
    'Saturday at seven, the rooftop overlooking the city lights. Just come — the rest is on me.',
    'I wanted to send something you can keep long after the night is over.',
  ],
  gratitude: [
    'Thank you for standing beside me on the days when words felt heavy.',
    'Having someone like you in my life is the rarest kind of luck.',
  ],
};

export function findTemplateById(id?: string): LetterRecord {
  if (id === 'demo-galaxy') {
    return DEMO_GALAXY_LETTER;
  }
  return DEMO_LETTERS.find((item) => item.id === id) ?? DEMO_LETTERS[0];
}
