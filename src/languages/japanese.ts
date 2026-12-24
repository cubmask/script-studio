import type { LanguageAdapter } from './types';
import { japaneseLibrary } from '../library/japanese';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc } from './common';
import { graphemes, wordSegments } from '../engine/text';
import { romanizeKana } from '../translit/japanese';

export const japanese: LanguageAdapter = {
  id: 'japanese', name: 'Japanese', nativeName: '日本語', direction: 'ltr', script: 'Jpan', locale: 'ja', joining: false, emBox: true, strokeSet: { id: 'ja', name: 'KanjiVG' },
  fonts: [
    { id: 'klee', label: 'Klee One (textbook / kyōkasho style)', file: 'KleeOne-Regular.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://github.com/fontworks-fonts/Klee' },
    { id: 'notosansjp', label: 'Noto Sans JP (gothic)', file: 'NotoSansJP.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/noto-cjk' },
  ],
  recommendedGuide: { character: 'cross', word: 'cross', text: 'genko' },
  guides: ['cross', 'square', 'diagonal', 'nine', 'genko', 'baseline', 'ruled', 'blank'],
  metrics: { extentSample: '永国あアぎょ', bodyTop: 'あ' },
  normalize: nfc,
  transliteration: {
    name: 'Hepburn (from kana)',
    note: 'Romanises kana only. Kanji are romanised from the kana reading you or the library supply, never guessed. ー becomes a macron; kana vowel pairs (おう, えい) are written as spelled; the particle は is written ha except in fixed greetings.',
    romanize: (u) => romanizeKana(u.reading ?? '') ?? romanizeKana(u.text),
  },
  characters: (t) => letterGraphemes(t, 'ja'),
  words: (t) => wordSegments(t, 'ja'),
  cells: (u) => graphemes(u, 'ja'),
  capabilities: {
    strokeOrder: { supported: true, note: 'Stroke order for 6,984 kana and kanji comes from KanjiVG (CC BY-SA 3.0, kanjivg.tagaini.net), drawn from its own stroke paths. Characters it does not cover get no strip; nothing is inferred from font outlines.' },
    transliteration: { supported: true, note: 'Hepburn romaji from kana (turn on in Settings). Kanji need a kana reading after a "|".' },
    audio: DEVICE_SPEECH,
  },
  notes: [
    'Kanji readings are never guessed. Readings you type after a "|" are printed exactly as supplied.',
    'Klee One follows textbook handwriting forms, which suits copying practice; it covers the Jōyō kanji.',
    'Small kana (ゃ, っ) get their own cell, as in genkō yōshi. Readings print above, below or beside each word; true per-character furigana and vertical writing are not built yet.',
  ],
  defaults: { cellMm: 16 },
  library: japaneseLibrary,
  samples: {
    character: 'あ い う え お か き く け こ',
    word: '日本語 | にほんご | Japanese language\n東京 | とうきょう | Tokyo\n勉強 | べんきょう | study\nひらがな | | hiragana\nカタカナ | | katakana',
    text: 'わたしは日本語を勉強しています。',
  },
};
