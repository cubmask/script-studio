import type { LanguageAdapter } from './types';
import { FONT_LICENSE, NO_AUDIO, NO_STROKE_ORDER, NO_TRANSLIT, letterGraphemes, nfc, spaceWords } from './common';
import { graphemes } from '../engine/text';

/** Optional Arabic vowel layer: tanwin, fatha, damma, kasra, shadda, sukun, dagger alif and minor marks.
 *  Maddah (U+0653) and hamza (U+0654/5) are part of the spelling and are kept. */
export const ARABIC_OPTIONAL_MARKS = /[ً-ْٖ-ٰٟ]/gu;

export const arabic: LanguageAdapter = {
  id: 'arabic', name: 'Arabic', nativeName: 'العربية', direction: 'rtl', script: 'Arab', locale: 'ar', joining: true,
  fonts: [
    { id: 'naskh', label: 'Noto Naskh Arabic (Naskh, textbook)', file: 'NotoNaskhArabic.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://github.com/notofonts/arabic' },
    { id: 'vazirmatn', label: 'Vazirmatn (modern sans)', file: 'Vazirmatn.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/rastikerdar/vazirmatn' },
  ],
  recommendedGuide: { character: 'connected', word: 'connected', text: 'connected' },
  guides: ['connected', 'baseline', 'ruled', 'three-line', 'square', 'blank'],
  metrics: { extentSample: 'آلأإكطظجعقنيًٌٍَُِّْ', bodyTop: 'س', ascTop: 'ا', descBottom: 'ن' },
  marksLabel: 'Vowel marks (ḥarakāt)',
  normalize: nfc,
  stripMarks: (t) => t.replace(ARABIC_OPTIONAL_MARKS, ''),
  characters: (t) => letterGraphemes(t, 'ar'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'ar'),
  capabilities: { strokeOrder: NO_STROKE_ORDER, transliteration: NO_TRANSLIT, audio: NO_AUDIO },
  notes: [
    'Words are shaped with full contextual joining (initial, medial, final and isolated forms, lam-alif ligatures).',
    'In Character mode each letter is shown in its isolated form. Positional-form tables arrive in Release 2.',
    'Choosing a square grid for words splits them into isolated letters, which suits letter analysis only.',
  ],
  defaults: { rowHeightMm: 22 },
  samples: {
    character: 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي',
    word: 'كِتَاب | kitāb | book\nبَيْت | bayt | house\nقَلَم | qalam | pen\nمَدْرَسَة | madrasa | school\nشُكْرًا | shukran | thank you',
    text: 'السَّلَامُ عَلَيْكُمْ\nأَنَا أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ',
  },
};
