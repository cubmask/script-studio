// Offline composer: builds a dialogue or story from the learner's own sentences, without any network.
// It selects sentences that cover the corpus words, keeps the learner's order, and assigns speakers.
import type { LanguageAdapter } from '../languages/types';
import { findTargets, isQuestion } from './corpus';
import type { ComposeOptions, CorpusItem, GeneratedScript, ScriptLine } from './types';

export class ComposeError extends Error {}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function composeOffline(items: CorpusItem[], opts: ComposeOptions, adapter: LanguageAdapter): GeneratedScript {
  const sentences = items.filter((i) => i.sentence);
  const words = items.filter((i) => !i.sentence).map((i) => i.text);
  if (sentences.length < 2) {
    throw new ComposeError(sentences.length
      ? 'Arranging needs at least two sentences in your corpus. Add more sentences, or use Claude to write new ones from your words.'
      : 'Your corpus has words but no sentences. Arranging only reuses your own sentences, so add some, or use Claude to write new ones from your words.');
  }
  const r = rng(opts.seed ?? 1);
  const n = Math.max(2, Math.min(opts.length, sentences.length));
  const hits = new Map(sentences.map((s) => [s, findTargets(s.text, words)]));

  // Greedy cover: each pick adds the most corpus words not yet used; ties are broken by the seed.
  const chosen: CorpusItem[] = [];
  const covered = new Set<string>();
  const pool = sentences.map((s) => ({ s, k: r() }));
  while (chosen.length < n && pool.length) {
    let best = 0;
    for (let i = 1; i < pool.length; i++) {
      const gain = (x: (typeof pool)[number]) => hits.get(x.s)!.filter((w) => !covered.has(w)).length;
      const gi = gain(pool[i]), gb = gain(pool[best]);
      if (gi > gb || (gi === gb && pool[i].k < pool[best].k)) best = i;
    }
    const [{ s }] = pool.splice(best, 1);
    chosen.push(s);
    hits.get(s)!.forEach((w) => covered.add(w));
  }
  chosen.sort((a, b) => a.index - b.index);

  // A dialogue should not end on an unanswered question: drop it, or swap in the sentence that follows it in the corpus.
  if (opts.kind === 'dialogue' && chosen.length > 2 && isQuestion(chosen[chosen.length - 1], adapter)) {
    const q = chosen[chosen.length - 1];
    const next = sentences.find((s) => s.index > q.index && !chosen.includes(s) && !isQuestion(s, adapter));
    if (next) chosen.push(next); else chosen.pop();
  }

  const speakers = opts.speakers.filter(Boolean).length ? opts.speakers.filter(Boolean) : ['A', 'B'];
  const lines: ScriptLine[] = chosen.map((s, i) => ({
    text: s.text, reading: s.reading, meaning: s.meaning, targets: hits.get(s) ?? [],
    ...(opts.kind === 'dialogue' ? { speaker: speakers[i % speakers.length] } : {}),
  }));
  const used = words.filter((w) => covered.has(w));
  const warnings: string[] = [];
  if (sentences.length < opts.length) warnings.push(`Your corpus has ${sentences.length} sentences, so the ${opts.kind} has ${lines.length} lines rather than ${opts.length}.`);
  if (opts.kind === 'dialogue') warnings.push('Speakers alternate line by line. Check that each reply fits, and edit the speaker names if needed.');
  return {
    kind: opts.kind, language: adapter.id, engine: 'offline', lines,
    title: opts.topic?.trim() || (opts.kind === 'dialogue' ? 'Dialogue' : 'Story'),
    used, unused: words.filter((w) => !covered.has(w)), warnings,
  };
}
