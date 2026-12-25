import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareUrl,
  decodeLetterPayload,
  encodeLetterPayload,
  generateLetterId,
  getSealMonogram,
  parseHashRoute,
  splitLetterParagraphs,
  validateLetterInput,
} from './letterStore';
import type { LetterRecord } from '../types/letter';

test('validateLetterInput rejects empty recipient and short message', () => {
  const result = validateLetterInput({ recipientName: '   ', body: 'مرحبا', senderName: 'علي' });
  assert.equal(result.valid, false);
  assert.ok(result.errors.recipientName);
  assert.ok(result.errors.body);
});

test('validateLetterInput accepts valid Arabic letter input', () => {
  const result = validateLetterInput({
    recipientName: 'ليلى',
    body: 'كل عام وأنتِ أجمل ما مرّ بحياتي وأقرب الناس إلى قلبي.',
    senderName: 'كريم',
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('encodeLetterPayload and decodeLetterPayload round-trip Arabic text losslessly', () => {
  const letter: LetterRecord = {
    id: 'q-test12',
    recipientName: 'سارة',
    senderName: 'يوسف',
    envelopeSubtitle: 'رسالة من القلب إليكِ',
    occasion: 'love',
    body: 'أنتِ الضوء الذي يملأ أيامي هدوءاً وسلاماً.\n\nشكراً لوجودك دائماً بجانبي.',
    font: 'ruqaa',
    theme: 'indigo',
    sealColor: 'crimson',
    finale: 'galaxy',
    photoCaption: 'قهوتنا الأولى عند الغروب',
    createdAt: '2026-12-22T12:00:00.000Z',
    openCount: 0,
  };

  const encoded = encodeLetterPayload(letter);
  const decoded = decodeLetterPayload(encoded);
  assert.ok(decoded);
  assert.equal(decoded.id, letter.id);
  assert.equal(decoded.recipientName, letter.recipientName);
  assert.equal(decoded.senderName, letter.senderName);
  assert.equal(decoded.body, letter.body);
  assert.equal(decoded.finale, 'galaxy');
  assert.equal(decoded.sealColor, 'crimson');
  assert.equal(decoded.photoCaption, letter.photoCaption);
});

test('decodeLetterPayload returns null for corrupted strings', () => {
  assert.equal(decodeLetterPayload('!!!not-valid-base64!!!'), null);
  assert.equal(decodeLetterPayload(''), null);
});

test('splitLetterParagraphs trims lines and drops empty breaks', () => {
  const paragraphs = splitLetterParagraphs('  السطر الأول  \n\n\n  السطر الثاني \n');
  assert.deepEqual(paragraphs, ['السطر الأول', 'السطر الثاني']);
});

test('getSealMonogram returns first character or default Arabic ق', () => {
  assert.equal(getSealMonogram('أحمد'), 'أ');
  assert.equal(getSealMonogram('   '), 'ق');
});

test('parseHashRoute parses home, create template, letters, and viewer routes', () => {
  assert.deepEqual(parseHashRoute(''), { view: 'home' });
  assert.deepEqual(parseHashRoute('#/letters'), { view: 'letters' });
  assert.equal(parseHashRoute('#/create?template=demo-birthday').templateId, 'demo-birthday');
  const viewer = parseHashRoute('#/l/q-abc123?d=xyz');
  assert.equal(viewer.view, 'viewer');
  assert.equal(viewer.letterId, 'q-abc123');
  assert.equal(viewer.encodedData, 'xyz');
});

test('generateLetterId produces q- prefixed id and buildShareUrl embeds payload', () => {
  const id = generateLetterId(0.5);
  assert.ok(id.startsWith('q-'));
  const url = buildShareUrl(
    {
      id,
      recipientName: 'نور',
      senderName: 'عمر',
      envelopeSubtitle: 'إليك',
      occasion: 'custom',
      body: 'أمسية هادئة تنتظرنا تحت السماء الصافية هذا المساء.',
      font: 'amiri',
      theme: 'emerald',
      sealColor: 'gold',
      finale: 'constellation',
      createdAt: '2026-12-22T12:00:00.000Z',
      openCount: 0,
    },
    'https://qamariya.local/'
  );
  assert.ok(url.includes(`#/l/${id}?d=`));
});
