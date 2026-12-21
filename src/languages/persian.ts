import type { LanguageAdapter } from './types';
import { persianLibrary } from '../library/persian';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc, spaceWords, authoredStrokeOrder } from './common';
import { stripArabicMarks } from './arabic';
import { graphemes } from '../engine/text';

export const persian: LanguageAdapter = {
  id: 'persian', name: 'Persian (Farsi)', nativeName: 'فارسی', direction: 'rtl', script: 'Arab', locale: 'fa', joining: true,
  fonts: [
    { id: 'vazirmatn', label: 'Vazirmatn (Persian sans)', file: 'Vazirmatn.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/rastikerdar/vazirmatn' },
    { id: 'naskh', label: 'Noto Naskh Arabic (Naskh)', file: 'NotoNaskhArabic.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://github.com/notofonts/arabic' },
  ],
  recommendedGuide: { character: 'connected', word: 'connected', text: 'connected' },
  guides: ['connected', 'baseline', 'ruled', 'three-line', 'square', 'blank'],
  metrics: { extentSample: 'آلأگکژچجعقنیًٌٍَُِّْ', bodyTop: 'س', ascTop: 'ا', descBottom: 'ن' },
  marks: { label: 'Vowel marks', partialLabel: 'Partial: keep tashdid and tanvin' },
  digits: '۰۱۲۳۴۵۶۷۸۹',
  normalize: nfc, // ZWNJ (U+200C) is preserved; Arabic kaf/yeh are not silently rewritten.
  stripMarks: stripArabicMarks,
  characters: (t) => letterGraphemes(t, 'fa'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'fa'),
  capabilities: { strokeOrder: authoredStrokeOrder('the stand-alone Naskh letters, including پ چ ژ گ: the body first, then dots'), transliteration: { supported: false, note: 'No automatic romanisation, because written Persian omits short vowels. Library sets use a learner romanisation (â = long a, x = kh); type your own after a "|".' }, audio: DEVICE_SPEECH },
  notes: [
    'Shaped with the Persian language system, so the zero-width non-joiner (as in می‌خواهم) breaks joining correctly.',
    'Arabic pronunciation rules are never applied. Persian short vowels are not written, so there is no automatic romanisation; library sets carry checked readings.',
    'Text is not auto-converted between Arabic ك/ي and Persian ک/ی; what you type is what prints.',
  ],
  defaults: { rowHeightMm: 22 },
  library: persianLibrary,
  samples: {
    character: 'ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی',
    word: 'سلام | salâm | hello\nکتاب | ketâb | book\nخانه | xâne | house\nپدر | pedar | father\nمی‌خواهم | mixâham | I want',
    text: 'من فارسی یاد می‌گیرم.',
  },
};
