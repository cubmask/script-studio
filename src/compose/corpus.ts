// Reads a learner's corpus (editor text or a collection) into words and sentences.
import type { LanguageAdapter } from '../languages/types';
import { parseEntries } from '../engine/content';
import type { CorpusEntry } from '../corpus/types';
import { readingOf } from '../corpus/collections';
import type { CorpusItem } from './types';

/** Sentence-final punctuation across the supported scripts (Latin, CJK, Arabic, Urdu, Devanagari/Gurmukhi danda, Ethiopic). */
const SENTENCE_END = /[.!?。！？؟۔।॥።፧፨…]["'”’」』)\]]*$/u;
const QUESTION_END = /[?？؟፧]["'”’」』)\]]*$/u;

/** Question words and particles for scripts that often end questions without a question mark. */
const QUESTION_HINTS: Partial<Record<string, RegExp>> = {
  japanese: /(か|の|かな)[。]?$/u,
  mandarin: /(吗|呢|嗎)[。]?$/u,
  thai: /(ไหม|มั้ย|หรือ(เปล่า)?|อะไร|ที่ไหน|เท่าไร|เมื่อไร|ทำไม|ใคร|ยังไง|อย่างไร)(ครับ|คะ|ค่ะ|จ๊ะ)?$/u,
  korean: /(까|니|나요|어요|아요|에요)\?$/u,
};

export function wordCount(text: string, adapter: LanguageAdapter): number {
  return Array.from(new Intl.Segmenter(adapter.locale, { granularity: 'word' }).segment(text)).filter((s) => s.isWordLike).length;
}

/** A sentence ends with sentence punctuation or has at least three words; anything shorter is vocabulary. */
export function isSentence(text: string, adapter: LanguageAdapter): boolean {
  const t = text.trim();
  if (SENTENCE_END.test(t)) return wordCount(t, adapter) >= 2 || /[?？؟፧]/u.test(t);
  return wordCount(t, adapter) >= 3;
}

export function isQuestion(item: { text: string; meaning?: string }, adapter: LanguageAdapter): boolean {
  if (QUESTION_END.test(item.text.trim())) return true;
  if (item.meaning && /\?\s*$/.test(item.meaning)) return true;
  return QUESTION_HINTS[adapter.id]?.test(item.text.trim()) ?? false;
}

function toItems(rows: { text: string; reading?: string; meaning?: string }[], adapter: LanguageAdapter): CorpusItem[] {
  const seen = new Set<string>();
  const out: CorpusItem[] = [];
  for (const r of rows) {
    const text = r.text.trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push({ text, reading: r.reading || undefined, meaning: r.meaning || undefined, sentence: isSentence(text, adapter), index: out.length });
  }
  return out;
}

/** Editor text: one item per line, `text | reading | meaning`. Lists on one line (commas, 、 …) are split into words. */
export function corpusFromText(input: string, adapter: LanguageAdapter): CorpusItem[] {
  const rows = parseEntries(adapter.normalize(input)).flatMap((u) => {
    if (u.reading || u.meaning || SENTENCE_END.test(u.text)) return [u];
    // A list on one line ("water, bread, station") becomes words, but a comma inside a sentence does not split it.
    const parts = u.text.split(/[,、，;；\t]+/u).map((p) => p.trim()).filter(Boolean);
    return parts.length > 1 && parts.every((p) => !isSentence(p, adapter)) ? parts.map((text) => ({ text })) : [u];
  });
  return toItems(rows, adapter);
}

export function corpusFromEntries(entries: CorpusEntry[], adapter: LanguageAdapter): CorpusItem[] {
  return toItems(entries.map((e) => ({ text: adapter.normalize(e.native), reading: readingOf(e), meaning: e.english })), adapter);
}

export function describeCorpus(items: CorpusItem[]) {
  const sentences = items.filter((i) => i.sentence).length;
  return { sentences, words: items.length - sentences };
}

/** Corpus words that occur verbatim in a line, longest first so "good morning" wins over "good". */
export function findTargets(line: string, words: string[]): string[] {
  const hits: string[] = [];
  let rest = line;
  for (const w of [...words].sort((a, b) => b.length - a.length)) {
    if (w && rest.includes(w)) { hits.push(w); rest = rest.split(w).join('\u0000'); }
  }
  // Report in reading order.
  return hits.sort((a, b) => line.indexOf(a) - line.indexOf(b));
}
