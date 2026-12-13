import type { LanguageAdapter } from './types';
import { FONT_LICENSE, NO_AUDIO, NO_STROKE_ORDER, NO_TRANSLIT, letterGraphemes, nfc, spaceWords } from './common';
import { graphemes } from '../engine/text';

export const amharic: LanguageAdapter = {
  id: 'amharic', name: 'Amharic', nativeName: 'አማርኛ', direction: 'ltr', script: 'Ethi', locale: 'am', joining: false,
  fonts: [
    { id: 'noto', label: 'Noto Sans Ethiopic', file: 'NotoSansEthiopic.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/ethiopic' },
    { id: 'abyssinica', label: 'Abyssinica SIL (traditional)', file: 'AbyssinicaSIL-Regular.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://software.sil.org/abyssinica/' },
  ],
  recommendedGuide: { character: 'square', word: 'square', text: 'three-line' },
  guides: ['square', 'cross', 'three-line', 'baseline', 'ruled', 'blank'],
  metrics: { extentSample: 'ሀሁፖፏቍጯጮ', bodyTop: 'ሀለመ' },
  normalize: nfc,
  characters: (t) => letterGraphemes(t, 'am'),
  words: spaceWords, // splits on spaces and Ethiopic word space ፡ and full stop ።
  cells: (u) => graphemes(u, 'am'),
  capabilities: { strokeOrder: NO_STROKE_ORDER, transliteration: NO_TRANSLIT, audio: NO_AUDIO },
  notes: [
    'Each fidel is one syllable sign (consonant + vowel order) and gets its own cell.',
    'Seven-order family tables, the core Amharic inventory and confusion pairs arrive in Release 2.',
  ],
  defaults: { cellMm: 16, rowHeightMm: 16 },
  samples: {
    character: 'ሀ ሁ ሂ ሃ ሄ ህ ሆ\nለ ሉ ሊ ላ ሌ ል ሎ\nመ ሙ ሚ ማ ሜ ም ሞ',
    word: 'ሰላም | selam | hello, peace\nአማርኛ | amarəñña | Amharic\nቤት | bet | house\nውሃ | wəha | water\nአመሰግናለሁ | ämäsäggənallähu | thank you',
    text: 'ሰላም ነው? አማርኛ እማራለሁ።',
  },
};
