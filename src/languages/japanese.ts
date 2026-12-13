import type { LanguageAdapter } from './types';
import { FONT_LICENSE, NO_AUDIO, NO_TRANSLIT, letterGraphemes, nfc } from './common';
import { graphemes, wordSegments } from '../engine/text';

export const japanese: LanguageAdapter = {
  id: 'japanese', name: 'Japanese', nativeName: '日本語', direction: 'ltr', script: 'Jpan', locale: 'ja', joining: false, emBox: true,
  fonts: [
    { id: 'klee', label: 'Klee One (textbook / kyōkasho style)', file: 'KleeOne-Regular.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://github.com/fontworks-fonts/Klee' },
    { id: 'notosansjp', label: 'Noto Sans JP (gothic)', file: 'NotoSansJP.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/noto-cjk' },
  ],
  recommendedGuide: { character: 'cross', word: 'cross', text: 'genko' },
  guides: ['cross', 'square', 'diagonal', 'nine', 'genko', 'baseline', 'ruled', 'blank'],
  metrics: { extentSample: '永国あアぎょ', bodyTop: 'あ' },
  normalize: nfc,
  characters: (t) => letterGraphemes(t, 'ja'),
  words: (t) => wordSegments(t, 'ja'),
  cells: (u) => graphemes(u, 'ja'),
  capabilities: {
    strokeOrder: { supported: false, note: 'Verified kanji/kana stroke order (KanjiVG, CC BY-SA 3.0) is planned for Release 4. No stroke sequence is invented from font outlines.' },
    transliteration: NO_TRANSLIT,
    audio: NO_AUDIO,
  },
  notes: [
    'Kanji readings are never guessed. Readings you type after a "|" are printed exactly as supplied.',
    'Klee One follows textbook handwriting forms, which suits copying practice; it covers the Jōyō kanji.',
    'Small kana (ゃ, っ) get their own cell, as in genkō yōshi. Vertical writing and furigana layout arrive in later releases.',
  ],
  defaults: { cellMm: 16 },
  samples: {
    character: 'あ い う え お か き く け こ',
    word: '日本語 | にほんご | Japanese language\n東京 | とうきょう | Tokyo\n勉強 | べんきょう | study\nひらがな | | hiragana\nカタカナ | | katakana',
    text: 'わたしは日本語を勉強しています。',
  },
};
