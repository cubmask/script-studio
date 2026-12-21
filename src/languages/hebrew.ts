import type { LanguageAdapter } from './types';
import { hebrewLibrary } from '../library/hebrew';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc, spaceWords, authoredStrokeOrder } from './common';
import { graphemes } from '../engine/text';

/** Niqqud, dagesh/mappiq, rafe, shin/sin dots, qamats qatan, plus cantillation marks. Maqaf and sof pasuq are kept. */
export const HEBREW_POINTS = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/gu;
const DAGESH_LETTERS = new Set(['ב', 'כ', 'ך', 'פ', 'ף']);
/** Partial pointing keeps only the marks that change a letter's consonant: dagesh in ב כ פ and the shin/sin dot. */
export function stripHebrewMarks(text: string, level: 'all' | 'partial'): string {
  if (level === 'all') return text.replace(HEBREW_POINTS, '');
  let base = '';
  let out = '';
  for (const ch of text) {
    if (/[\u05D0-\u05EA]/u.test(ch)) { base = ch; out += ch; continue; }
    if (ch === '\u05C1' || ch === '\u05C2') { out += ch; continue; }
    if (ch === '\u05BC' && DAGESH_LETTERS.has(base)) { out += ch; continue; }
    if (/[\u0591-\u05BD\u05BF\u05C4\u05C5\u05C7]/u.test(ch)) continue;
    base = ''; out += ch;
  }
  return out;
}

export const hebrew: LanguageAdapter = {
  id: 'hebrew', name: 'Hebrew', nativeName: 'עברית', direction: 'rtl', script: 'Hebr', locale: 'he', joining: false,
  fonts: [
    { id: 'sans', label: 'Noto Sans Hebrew (print)', file: 'NotoSansHebrew.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/hebrew' },
    { id: 'serif', label: 'Noto Serif Hebrew (book)', file: 'NotoSerifHebrew.ttf', style: 'serif', license: FONT_LICENSE, source: 'https://github.com/notofonts/hebrew' },
  ],
  recommendedGuide: { character: 'four-line', word: 'four-line', text: 'four-line' },
  guides: ['four-line', 'three-line', 'baseline', 'ruled', 'square', 'cross', 'blank'],
  metrics: { extentSample: 'לךקּשָׁבֻּםְִֵ', bodyTop: 'במ', ascTop: 'ל', descBottom: 'ק' },
  marks: { label: 'Niqqud', partialLabel: 'Partial: only dagesh in בּ כּ פּ and shin/sin dots', note: 'Niqqud can be removed but never added automatically: type or load pointed text to start from full niqqud.' },
  normalize: nfc,
  stripMarks: stripHebrewMarks,
  characters: (t) => letterGraphemes(t, 'he'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'he'),
  capabilities: { strokeOrder: authoredStrokeOrder('the 27 print (block) letters, including final forms'), transliteration: { supported: false, note: 'No automatic romanisation: unpointed Hebrew does not show its vowels. Library sets carry checked readings; type your own after a "|".' }, audio: DEVICE_SPEECH },
  notes: [
    'Final forms (ך ם ן ף ץ) are separate letters and print exactly as typed.',
    'Niqqud: as typed, partial, none, or each word pointed then unpointed. Unpointed words are ambiguous, so readings come only from you or the library.',
    'Printed letterforms only: no openly licensed modern cursive Hebrew font has been verified yet.',
  ],
  defaults: { rowHeightMm: 18 },
  library: hebrewLibrary,
  samples: {
    character: 'א ב ג ד ה ו ז ח ט י כ ל מ נ ס ע פ צ ק ר ש ת ך ם ן ף ץ',
    word: 'שָׁלוֹם | shalom | hello, peace\nתּוֹדָה | toda | thank you\nבַּיִת | bayit | house\nסֵפֶר | sefer | book\nמַיִם | mayim | water',
    text: 'בֹּקֶר טוֹב\nאֲנִי לוֹמֵד עִבְרִית',
  },
};
