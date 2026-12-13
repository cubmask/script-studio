import type { LanguageAdapter } from './types';
import { FONT_LICENSE, NO_AUDIO, NO_STROKE_ORDER, NO_TRANSLIT, letterGraphemes, nfc, spaceWords } from './common';
import { graphemes } from '../engine/text';

/** Niqqud, dagesh/mappiq, rafe, shin/sin dots, qamats qatan, plus cantillation marks. Maqaf and sof pasuq are kept. */
export const HEBREW_POINTS = /[֑-ׇֽֿׁׂׅׄ]/gu;

export const hebrew: LanguageAdapter = {
  id: 'hebrew', name: 'Hebrew', nativeName: 'עברית', direction: 'rtl', script: 'Hebr', locale: 'he', joining: false,
  fonts: [
    { id: 'sans', label: 'Noto Sans Hebrew (print)', file: 'NotoSansHebrew.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/hebrew' },
    { id: 'serif', label: 'Noto Serif Hebrew (book)', file: 'NotoSerifHebrew.ttf', style: 'serif', license: FONT_LICENSE, source: 'https://github.com/notofonts/hebrew' },
  ],
  recommendedGuide: { character: 'four-line', word: 'four-line', text: 'four-line' },
  guides: ['four-line', 'three-line', 'baseline', 'ruled', 'square', 'cross', 'blank'],
  metrics: { extentSample: 'לךקּשָׁבֻּםְִֵ', bodyTop: 'במ', ascTop: 'ל', descBottom: 'ק' },
  marksLabel: 'Niqqud',
  normalize: nfc,
  stripMarks: (t) => t.replace(HEBREW_POINTS, ''),
  characters: (t) => letterGraphemes(t, 'he'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'he'),
  capabilities: { strokeOrder: NO_STROKE_ORDER, transliteration: NO_TRANSLIT, audio: NO_AUDIO },
  notes: [
    'Final forms (ך ם ן ף ץ) are separate letters and print exactly as typed.',
    'Niqqud can be shown or hidden. Partial niqqud and the "pointed then unpointed" progression arrive in Release 2.',
    'Printed letterforms only: no openly licensed modern cursive Hebrew font has been verified yet.',
  ],
  defaults: { rowHeightMm: 18 },
  samples: {
    character: 'א ב ג ד ה ו ז ח ט י כ ל מ נ ס ע פ צ ק ר ש ת ך ם ן ף ץ',
    word: 'שָׁלוֹם | shalom | hello, peace\nתּוֹדָה | toda | thank you\nבַּיִת | bayit | house\nסֵפֶר | sefer | book\nמַיִם | mayim | water',
    text: 'בֹּקֶר טוֹב\nאֲנִי לוֹמֵד עִבְרִית',
  },
};
