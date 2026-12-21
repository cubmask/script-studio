import type { LanguageAdapter } from './types';
import { amharicLibrary } from '../library/amharic';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc, spaceWords, authoredStrokeOrder } from './common';
import { graphemes } from '../engine/text';
import { romanizeAmharic } from '../translit/ethiopic';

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
  transliteration: {
    name: 'Practical romanisation',
    note: 'Fidel by fidel: vowel orders ä u i a e ə o; ሀ ሐ ኀ all read h. Gemination is not written in the script, and the 6th-order ə is often silent, so check readings against a speaker.',
    romanize: (u) => romanizeAmharic(u.text),
  },
  characters: (t) => letterGraphemes(t, 'am'),
  words: spaceWords, // splits on spaces and Ethiopic word space ፡ and full stop ።
  cells: (u) => graphemes(u, 'am'),
  capabilities: { strokeOrder: authoredStrokeOrder('the first-order fidel, plus the 2nd (u), 3rd (i) and 5th (e) orders; the other orders have no guide yet'), transliteration: { supported: true, note: 'Automatic practical romanisation (turn on in Settings). It cannot show gemination, which Ethiopic script does not write.' }, audio: DEVICE_SPEECH },
  notes: [
    'Each fidel is one syllable sign (consonant + vowel order) and gets its own cell.',
    'The library has all 34 core families in seven orders, order-by-order sets, labialised forms, homophone and look-alike sets.',
  ],
  defaults: { cellMm: 16, rowHeightMm: 16 },
  library: amharicLibrary,
  samples: {
    character: 'ሀ ሁ ሂ ሃ ሄ ህ ሆ\nለ ሉ ሊ ላ ሌ ል ሎ\nመ ሙ ሚ ማ ሜ ም ሞ',
    word: 'ሰላም | selam | hello, peace\nአማርኛ | amarəñña | Amharic\nቤት | bet | house\nውሃ | wəha | water\nአመሰግናለሁ | ämäsäggənallähu | thank you',
    text: 'ሰላም ነው? አማርኛ እማራለሁ።',
  },
};
