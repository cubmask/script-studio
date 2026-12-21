import type { LanguageAdapter } from './types';
import { shahmukhiLibrary } from '../library/shahmukhi';
import { DEVICE_SPEECH, letterGraphemes, nfc, spaceWords, authoredStrokeOrder } from './common';
import { stripArabicMarks } from './arabic';
import { graphemes } from '../engine/text';
import { NASTALIQ_FONTS, NASTALIQ_METRICS } from './urdu';

export const shahmukhi: LanguageAdapter = {
  id: 'shahmukhi', name: 'Punjabi (Shahmukhi)', nativeName: 'پنجابی', direction: 'rtl', script: 'Arab', locale: 'pa-Arab', joining: true,
  fonts: NASTALIQ_FONTS,
  recommendedGuide: { character: 'nastaliq', word: 'nastaliq', text: 'nastaliq' },
  guides: ['nastaliq', 'connected', 'baseline', 'ruled', 'square', 'blank'],
  metrics: { ...NASTALIQ_METRICS, extentSample: NASTALIQ_METRICS.extentSample + 'ݨ' },
  marks: { label: 'Vowel marks (zer, zabar, pesh)', partialLabel: 'Partial: keep shadd' },
  digits: '۰۱۲۳۴۵۶۷۸۹',
  normalize: nfc,
  stripMarks: stripArabicMarks,
  characters: (t) => letterGraphemes(t, 'pa-Arab'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'pa-Arab'),
  capabilities: { strokeOrder: authoredStrokeOrder('the stand-alone letters (drawn in Naskh shapes, so Nastaliq joins look different)'), transliteration: { supported: false, note: 'No automatic romanisation: Shahmukhi leaves short vowels unwritten. Library sets carry learner readings; type your own after a "|".' }, audio: DEVICE_SPEECH },
  notes: [
    'Shahmukhi uses the Urdu letters plus ݨ (retroflex ṇ). It uses the same Nastaliq fonts and guides as Urdu.',
    'Spelling varies more than in Urdu (for example with or without ݨ), so the library is kept short: the alphabet, the Punjabi-specific letter, numbers and common words.',
    'Device voices for Punjabi in Shahmukhi are rare. Audio is offered only when one is installed; a Gurmukhi or Urdu voice is never used instead.',
  ],
  defaults: { rowHeightMm: 28 },
  library: shahmukhiLibrary,
  samples: {
    character: 'ا ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن ݨ ں و ہ ھ ء ی ے',
    word: 'گھر | ghar | house\nکتاب | kitāb | book\nماں | māṅ | mother\nدوست | dost | friend\nروٹی | roṭī | bread',
    text: 'اک دو تِن چار پنج چھ ست اٹھ نوں دس',
  },
};
