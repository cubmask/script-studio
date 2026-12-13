import type { LanguageAdapter } from './types';
import { vietnameseLibrary } from '../library/vietnamese';
import { FONT_LICENSE, DEVICE_SPEECH, NO_STROKE_ORDER, letterGraphemes, nfc } from './common';
import { graphemes } from '../engine/text';

export const vietnamese: LanguageAdapter = {
  id: 'vietnamese', name: 'Vietnamese', nativeName: 'Tiếng Việt', direction: 'ltr', script: 'Latn', locale: 'vi', joining: false,
  fonts: [
    { id: 'andika', label: 'Andika (literacy letterforms)', file: 'Andika-Regular.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://software.sil.org/andika/' },
    { id: 'notosans', label: 'Noto Sans (print)', file: 'NotoSans.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/latin-greek-cyrillic' },
  ],
  recommendedGuide: { character: 'four-line', word: 'four-line', text: 'four-line' },
  guides: ['four-line', 'three-line', 'baseline', 'ruled', 'square', 'blank'],
  // Capitals with stacked vowel + tone marks reach highest; g/y/ạ reach lowest.
  metrics: { extentSample: 'ẪỖẬẶỸgjyỵ', bodyTop: 'xmno', ascTop: 'dhkl', descBottom: 'gpqy' },
  normalize: nfc, // composes decomposed input so each letter+diacritics is one unit
  marks: { label: 'Tone marks', note: 'Only the five tone marks (huyền, sắc, hỏi, ngã, nặng) are removed. Vowel-identity marks (ă â ê ô ơ ư) and đ are always kept.' },
  stripMarks: (t) => t.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/gu, '').normalize('NFC'),
  characters: (t) => letterGraphemes(t, 'vi'),
  // Spaces separate syllables in Vietnamese, not words: list multi-syllable words one per line.
  words: (t) => t.split(/[\s\p{P}]+/u).filter((w) => /\p{L}/u.test(w)),
  cells: (u) => graphemes(u, 'vi'),
  capabilities: { strokeOrder: NO_STROKE_ORDER, transliteration: { supported: false, note: 'Vietnamese is already written in Latin letters, so no romanisation is needed. IPA is not generated because it differs by region.' }, audio: DEVICE_SPEECH },
  notes: [
    'Input is normalised to NFC so stacked vowel and tone marks (ầ, ặ, ỡ) render as single, correctly placed letters.',
    'Spaces separate syllables, so put multi-syllable words (cảm ơn) one per line in Word mode.',
    'Tone marks can be hidden for tone-reconstruction practice while vowel marks stay. Pronunciation differs between Northern and Southern speech; no IPA is generated.',
  ],
  defaults: { rowHeightMm: 18 },
  library: vietnameseLibrary,
  samples: {
    character: 'a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y',
    word: 'ma\nmá\nmà\nmả\nmã\nmạ\ncảm ơn | | thank you\ntiếng Việt | | Vietnamese language',
    text: 'Xin chào. Tôi đang học tiếng Việt.',
  },
};
