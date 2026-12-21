// Turns raw user input into practice units. User-supplied readings and meanings are kept verbatim.
import type { ContentUnit, PracticeMode, WorksheetConfig } from './types';
import type { LanguageAdapter } from '../languages/types';
import { dedupe, LIST_SEPARATORS } from './text';

const GAP = /\{([^{}]+)\}/gu;
/** Removes `{gap}` marks from a text and returns the marked words (in order, without duplicates). */
export function extractGaps(text: string): { text: string; gaps: string[] } {
  const gaps: string[] = [];
  const clean = text.replace(GAP, (_m, w: string) => { const t = w.trim(); if (t && !gaps.includes(t)) gaps.push(t); return t; });
  return { text: clean, gaps };
}

/**
 * Line syntax: `native text | reading | meaning | speaker` — everything after the text is optional.
 * Words in {braces} are the line's recall targets (blanked in fill-the-gaps); the braces are not printed.
 */
export function parseEntries(input: string): ContentUnit[] {
  const out: ContentUnit[] = [];
  for (const raw of input.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const [first, reading, meaning, speaker] = line.includes('|') ? line.split('|').map((p) => p.trim()) : [line];
    const { text, gaps } = extractGaps(first);
    if (!text) continue;
    const u: ContentUnit = { text };
    if (reading) u.reading = reading;
    if (meaning) u.meaning = meaning;
    if (speaker) u.speaker = speaker;
    if (gaps.length) u.gaps = gaps;
    out.push(u);
  }
  return out;
}

type UnitOptions = Pick<WorksheetConfig, 'marks' | 'dedupe'> & Partial<Pick<WorksheetConfig, 'transliterate' | 'nativeDigits' | 'showPronunciation'>>;

/** Replaces ASCII digits with the script's own digits. */
export const toNativeDigits = (t: string, digits: string) => t.replace(/[0-9]/g, (d) => digits[Number(d)]);

export function buildUnits(input: string, mode: PracticeMode, adapter: LanguageAdapter, cfg: UnitOptions): ContentUnit[] {
  const strip = adapter.stripMarks;
  const marksOn = !!adapter.marks && !!strip;
  const prep = (t: string) => {
    let out = t;
    if (cfg.nativeDigits && adapter.digits) out = toNativeDigits(out, adapter.digits);
    if (marksOn && cfg.marks === 'hide') out = strip!(out, 'all');
    if (marksOn && cfg.marks === 'partial') out = strip!(out, adapter.marks!.partialLabel ? 'partial' : 'all');
    return out;
  };
  const entries = parseEntries(adapter.normalize(input)).map((e) => ({ ...e, text: prep(e.text), ...(e.gaps ? { gaps: e.gaps.map(prep) } : {}) }));
  let units: ContentUnit[] = [];
  if (mode === 'character') {
    for (const e of entries) {
      const chars = adapter.characters(e.text);
      if (chars.length === 1) units.push({ ...e, text: chars[0] });
      else units.push(...chars.map((c) => ({ text: c })));
    }
  } else if (mode === 'word') {
    const listLike = entries.length > 1 || entries.some((e) => e.reading || e.meaning) || LIST_SEPARATORS.test(entries[0]?.text ?? '');
    for (const e of entries) {
      if (e.reading || e.meaning) { units.push(e); continue; }
      if (listLike) {
        for (const item of e.text.split(LIST_SEPARATORS)) {
          const t = item.trim();
          if (t) units.push({ text: t });
        }
      } else units.push(...adapter.words(e.text).map((w) => ({ text: w })));
    }
  } else {
    units = entries.map((e) => ({ ...e, text: e.text.replace(/\s+/gu, ' ') }));
  }
  units = units.filter((u) => u.text.length > 0);
  if (cfg.dedupe && mode !== 'text') units = dedupe(units, (u) => u.text);
  // Progressive diacritics: each item first with its marks, then without (e.g. pointed → unpointed Hebrew).
  if (marksOn && cfg.marks === 'progressive') {
    units = units.flatMap((u) => {
      const bare = strip!(u.text, 'all');
      return bare === u.text ? [u] : [u, { ...u, text: bare }];
    });
  }
  if (cfg.transliterate && adapter.transliteration) {
    units = units.map((u) => {
      const auto = adapter.transliteration!.romanize(u);
      // A romanisation equal to the typed reading is dropped as a repeat, unless the reading is hidden.
      return auto && (auto !== u.reading || cfg.showPronunciation === false) && auto !== u.text ? { ...u, auto } : u;
    });
  }
  return units;
}
