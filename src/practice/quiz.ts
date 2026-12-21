// Multiple-choice recognition and recall questions built only from the learner's own items.
import type { ContentUnit } from '../engine/types';

export type QuizKind = 'native-to-meaning' | 'native-to-reading' | 'reading-to-native' | 'meaning-to-native';
export const QUIZ_KINDS: { id: QuizKind; label: string }[] = [
  { id: 'native-to-meaning', label: 'See the word, pick its meaning' },
  { id: 'native-to-reading', label: 'See the word, pick its sound' },
  { id: 'reading-to-native', label: 'See the sound, pick the word' },
  { id: 'meaning-to-native', label: 'See the meaning, pick the word' },
];
export interface Question { prompt: string; answer: string; options: string[]; promptIsNative: boolean; item: ContentUnit }

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffle<T>(xs: T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const readingOf = (u: ContentUnit) => u.translit || u.reading || u.auto || '';

export function buildQuiz(items: ContentUnit[], kind: QuizKind, seed = Date.now()): Question[] {
  const r = rng(seed);
  const [from, to]: [(u: ContentUnit) => string, (u: ContentUnit) => string] =
    kind === 'native-to-meaning' ? [(u) => u.text, (u) => u.meaning ?? '']
      : kind === 'native-to-reading' ? [(u) => u.text, readingOf]
        : kind === 'reading-to-native' ? [readingOf, (u) => u.text] : [(u) => u.meaning ?? '', (u) => u.text];
  const usable = items.filter((u) => from(u) && to(u));
  const pool = [...new Set(usable.map(to))];
  const qs: Question[] = [];
  for (const u of shuffle(usable, r)) {
    const answer = to(u);
    const options = shuffle([answer, ...shuffle(pool.filter((p) => p !== answer), r).slice(0, 3)], r);
    if (options.length < 2) continue;
    qs.push({ prompt: from(u), answer, options, promptIsNative: kind.startsWith('native'), item: u });
  }
  return qs;
}
