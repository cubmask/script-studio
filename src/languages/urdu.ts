import type { LanguageAdapter } from './types';
import { urduLibrary } from '../library/urdu';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc, spaceWords, authoredStrokeOrder } from './common';
import { stripArabicMarks } from './arabic';
import { graphemes } from '../engine/text';

export const NASTALIQ_FONTS = [
  { id: 'nastaliq', label: 'Noto Nastaliq Urdu (Nastaliq)', file: 'NotoNastaliqUrdu.ttf', style: 'textbook' as const, license: FONT_LICENSE, source: 'https://github.com/notofonts/nastaliq' },
  { id: 'gulzar', label: 'Gulzar (Nastaliq, open)', file: 'Gulzar-Regular.ttf', style: 'serif' as const, license: FONT_LICENSE, source: 'https://github.com/googlefonts/gulzar' },
  { id: 'naskh', label: 'Noto Naskh Arabic (Naskh, for beginners)', file: 'NotoNaskhArabic.ttf', style: 'print' as const, license: FONT_LICENSE, source: 'https://github.com/notofonts/arabic' },
];
/** Nastaliq words slope and stack, so guides use the real ink of tall and deep letters, not a Naskh tooth height. */
export const NASTALIQ_METRICS = { extentSample: 'آلگےںیٹبھیجنالکھنؤنستعلیقبِیَُّ', bodyTop: 'س', ascTop: 'ا', descBottom: 'ں' };

export const urdu: LanguageAdapter = {
  id: 'urdu', name: 'Urdu', nativeName: 'اردو', direction: 'rtl', script: 'Arab', locale: 'ur', joining: true,
  fonts: NASTALIQ_FONTS,
  recommendedGuide: { character: 'nastaliq', word: 'nastaliq', text: 'nastaliq' },
  guides: ['nastaliq', 'connected', 'baseline', 'ruled', 'square', 'blank'],
  metrics: NASTALIQ_METRICS,
  marks: { label: 'Vowel marks (aʿrāb)', partialLabel: 'Partial: keep tashdīd and tanvīn' },
  digits: '۰۱۲۳۴۵۶۷۸۹',
  normalize: nfc, // ہ (choṭī he), ھ (do-chashmī he), ی and ے are kept exactly as typed.
  stripMarks: stripArabicMarks,
  characters: (t) => letterGraphemes(t, 'ur'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'ur'),
  capabilities: { strokeOrder: authoredStrokeOrder('the stand-alone letters (drawn in Naskh shapes, so Nastaliq joins look different), including ٹ ڈ ڑ ں ھ ہ ے'), transliteration: { supported: false, note: 'No automatic romanisation: Urdu leaves short vowels unwritten, so readings would be guesses. Library sets carry learner readings; type your own after a "|".' }, audio: DEVICE_SPEECH },
  notes: [
    'Nastaliq is the default, as in Urdu schoolbooks. Words slope down to the baseline and letters stack, so the Nastaliq guide has a baseline, ascender and descender lines and dotted thirds, with no Naskh tooth line. Rows are taller than for Arabic.',
    'Shaped with the Urdu language system, so Urdu digits (۴ ۶ ۷) take their Urdu forms. Noto Naskh is offered for beginners who find Nastaliq hard to read.',
    'In Character mode each letter is shown in its isolated form; the library has positional forms and the do-chashmī he (ھ) aspirates.',
  ],
  defaults: { rowHeightMm: 28 },
  library: urduLibrary,
  samples: {
    character: 'ا ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن ں و ہ ھ ء ی ے',
    word: 'سلام | salām | hello\nشکریہ | shukriya | thank you\nپانی | pānī | water\nگھر | ghar | house\nکتاب | kitāb | book',
    text: 'میں اردو سیکھ رہا ہوں۔\nیہ کتاب ہے۔',
  },
};
