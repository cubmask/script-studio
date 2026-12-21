import type { LanguageAdapter } from './types';
import { arabicLibrary } from '../library/arabic';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc, spaceWords, authoredStrokeOrder } from './common';
import { graphemes } from '../engine/text';

/** Optional Arabic vowel layer: tanwin, fatha, damma, kasra, shadda, sukun, dagger alif and minor marks.
 *  Maddah (U+0653) and hamza (U+0654/5) are part of the spelling and are kept. */
export const ARABIC_OPTIONAL_MARKS = /[\u064B-\u0652\u0656-\u065F\u0670]/gu;
/** Partial vowelling keeps shadda (U+0651) and tanwīn (U+064B–U+064D); removes short vowels, sukūn and dagger alif. */
export const ARABIC_PARTIAL_MARKS = /[\u064E-\u0650\u0652\u0656-\u065F\u0670]/gu;
export const stripArabicMarks = (t: string, level: 'all' | 'partial') => t.replace(level === 'all' ? ARABIC_OPTIONAL_MARKS : ARABIC_PARTIAL_MARKS, '');

export const arabic: LanguageAdapter = {
  id: 'arabic', name: 'Arabic', nativeName: 'العربية', direction: 'rtl', script: 'Arab', locale: 'ar', joining: true,
  fonts: [
    { id: 'naskh', label: 'Noto Naskh Arabic (Naskh, textbook)', file: 'NotoNaskhArabic.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://github.com/notofonts/arabic' },
    { id: 'vazirmatn', label: 'Vazirmatn (modern sans)', file: 'Vazirmatn.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/rastikerdar/vazirmatn' },
  ],
  recommendedGuide: { character: 'connected', word: 'connected', text: 'connected' },
  guides: ['connected', 'baseline', 'ruled', 'three-line', 'square', 'blank'],
  metrics: { extentSample: 'آلأإكطظجعقنيًٌٍَُِّْ', bodyTop: 'س', ascTop: 'ا', descBottom: 'ن' },
  marks: { label: 'Vowel marks (ḥarakāt)', partialLabel: 'Partial: keep shadda and tanwīn' },
  digits: '٠١٢٣٤٥٦٧٨٩',
  normalize: nfc,
  stripMarks: stripArabicMarks,
  characters: (t) => letterGraphemes(t, 'ar'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'ar'),
  capabilities: { strokeOrder: authoredStrokeOrder('the stand-alone Naskh letters: the body from the right first, then dots and hamza'), transliteration: { supported: false, note: 'No automatic romanisation: unvowelled Arabic does not show its vowels, so readings would be guesses. Library sets carry checked romanisations; for your own words type them after a "|".' }, audio: DEVICE_SPEECH },
  notes: [
    'Words are shaped with full contextual joining (initial, medial, final and isolated forms, lam-alif ligatures).',
    'In Character mode each letter is shown in its isolated form. The library has a positional-forms set (isolated, initial, medial, final).',
    'Choosing a square grid for words splits them into isolated letters, which suits letter analysis only.',
  ],
  defaults: { rowHeightMm: 22 },
  library: arabicLibrary,
  samples: {
    character: 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي',
    word: 'كِتَاب | kitāb | book\nبَيْت | bayt | house\nقَلَم | qalam | pen\nمَدْرَسَة | madrasa | school\nشُكْرًا | shukran | thank you',
    text: 'السَّلَامُ عَلَيْكُمْ\nأَنَا أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ',
  },
};
