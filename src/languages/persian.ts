import type { LanguageAdapter } from './types';
import { FONT_LICENSE, NO_AUDIO, NO_STROKE_ORDER, NO_TRANSLIT, letterGraphemes, nfc, spaceWords } from './common';
import { ARABIC_OPTIONAL_MARKS } from './arabic';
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
  marksLabel: 'Vowel marks',
  normalize: nfc, // ZWNJ (U+200C) is preserved; Arabic kaf/yeh are not silently rewritten.
  stripMarks: (t) => t.replace(ARABIC_OPTIONAL_MARKS, ''),
  characters: (t) => letterGraphemes(t, 'fa'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'fa'),
  capabilities: { strokeOrder: NO_STROKE_ORDER, transliteration: NO_TRANSLIT, audio: NO_AUDIO },
  notes: [
    'Shaped with the Persian language system, so the zero-width non-joiner (as in می‌خواهم) breaks joining correctly.',
    'Arabic pronunciation rules are never applied. Persian transliteration arrives in Release 2.',
    'Text is not auto-converted between Arabic ك/ي and Persian ک/ی; what you type is what prints.',
  ],
  defaults: { rowHeightMm: 22 },
  samples: {
    character: 'ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی',
    word: 'سلام | salâm | hello\nکتاب | ketâb | book\nخانه | xâne | house\nپدر | pedar | father\nمی‌خواهم | mixâham | I want',
    text: 'من فارسی یاد می‌گیرم.',
  },
};
