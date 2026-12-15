import type { PracticeMode } from '../engine/types';
import type { LibraryCategory, LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

// Builds the learning sets for an alphabetic language from its content, so each language file only
// holds the letters and vocabulary themselves.

export type Pair = [native: string, meaning: string];
/** `native | | meaning` lines: the script is read as written, so the reading column stays empty. */
export const pairs = (p: Pair[]) => p.map(([n, m]) => `${n} | | ${m}`).join('\n');

export interface ExtraSet { category: LibraryCategory; title: string; lines: string; mode?: PracticeMode; id?: string }

export interface AlphabetContent {
  /** Lower-case letters, space separated, in alphabet order (Character mode). */
  alphabet: string;
  alphabetTitle: string;
  /** Capitals; generated with the language's own upper-casing rules (Turkish i → İ) when omitted. */
  capitals?: string;
  sets: ExtraSet[];
  words: Pair[];
  numbers: Pair[];
  days: Pair[];
  expressions: Pair[];
  sentences: string;
}

const slug = (t: string) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function alphabetLibrary(prefix: string, locale: string, c: AlphabetContent): LibrarySet[] {
  const set = (id: string, title: string, category: LibraryCategory, mode: PracticeMode, lines: string): LibrarySet =>
    ({ id: `${prefix}-${id}`, title, category, mode, lines, source: category === 'Script inventory' ? SRC_UNICODE : SRC_AUTHORED });
  return [
    set('alphabet', c.alphabetTitle, 'Script inventory', 'character', c.alphabet),
    set('capitals', 'Capital letters', 'Script inventory', 'character', c.capitals ?? c.alphabet.toLocaleUpperCase(locale)),
    ...c.sets.map((s) => set(s.id ?? slug(s.title), s.title, s.category, s.mode ?? 'word', s.lines)),
    set('words', 'Beginner words', 'Beginner vocabulary', 'word', pairs(c.words)),
    set('numbers', 'Numbers 1–10', 'Numbers', 'word', pairs(c.numbers)),
    set('days', 'Days of the week', 'Days and time', 'word', pairs(c.days)),
    set('expressions', 'Everyday expressions', 'Everyday expressions', 'word', pairs(c.expressions)),
    set('sentences', 'Beginner sentences', 'Beginner sentences', 'text', c.sentences),
  ];
}
