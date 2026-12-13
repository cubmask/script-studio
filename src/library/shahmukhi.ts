import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';
import { positionalForms } from './arabic';
import { ASPIRATES, URDU_LETTERS, URDU_NAMES, URDU_NON_JOINING } from './urdu';

// Shahmukhi = the Urdu alphabet plus ݨ (retroflex ṇ), placed after ن.
const LETTERS = URDU_LETTERS.flatMap((c) => (c === 'ن' ? [c, 'ݨ'] : [c]));
const NAMES: Record<string, string> = { ...URDU_NAMES, 'ݨ': 'ṇūṇ' };

export const shahmukhiLibrary: LibrarySet[] = [
  { id: 'pnb-alphabet', title: 'Alphabet (40 letters) with names', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: LETTERS.map((c) => `${c} | ${NAMES[c]}`).join('\n') },
  { id: 'pnb-positional', title: 'Positional forms of every letter', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: positionalForms(LETTERS.filter((c) => c !== 'ء' && c !== 'ں'), URDU_NON_JOINING, NAMES) },
  { id: 'pnb-special', title: 'Letters for Punjabi sounds', category: 'Character families', mode: 'character', source: SRC_UNICODE,
    lines: 'ݨ | ṇūṇ | retroflex ṇ (Punjabi)\nٹ | ṭe | retroflex ṭ\nڈ | ḍāl | retroflex ḍ\nڑ | ṛe | retroflex ṛ\nں | nūn ghunna | nasal vowel\nھ | do-chashmī he | aspiration' },
  { id: 'pnb-aspirates', title: 'Aspirated letters with do-chashmī he', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: ASPIRATES.split(' ').join('\n') },
  { id: 'pnb-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'گھر | ghar | house\nکتاب | kitāb | book\nماں | mā̃ | mother\nدوست | dost | friend\nروٹی | roṭī | bread\nدن | din | day\nرات | rāt | night' },
  { id: 'pnb-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'اک | ikk | one (۱)\nدو | do | two (۲)\nتِن | tinn | three (۳)\nچار | chār | four (۴)\nپنج | panj | five (۵)\nچھ | chhe | six (۶)\nست | satt | seven (۷)\nاٹھ | aṭṭh | eight (۸)\nنوں | naũ | nine (۹)\nدس | das | ten (۱۰)' },
  { id: 'pnb-digits', title: 'Digits ۰–۹', category: 'Numbers', mode: 'character', source: SRC_UNICODE,
    lines: '۰۱۲۳۴۵۶۷۸۹'.split('').map((d, i) => `${d} | | ${i}`).join('\n') },
];
