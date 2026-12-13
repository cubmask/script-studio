// Turns raw user input into practice units. User-supplied readings and meanings are kept verbatim.
import type { ContentUnit, PracticeMode, WorksheetConfig } from './types';
import type { LanguageAdapter } from '../languages/types';
import { dedupe, LIST_SEPARATORS } from './text';

/** Line syntax: `native text | reading | meaning` — reading and meaning are optional. */
export function parseEntries(input: string): ContentUnit[] {
  const out: ContentUnit[] = [];
  for (const raw of input.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.includes('|')) {
      const [text, reading, meaning] = line.split('|').map((p) => p.trim());
      if (text) out.push({ text, reading: reading || undefined, meaning: meaning || undefined });
    } else out.push({ text: line });
  }
  return out;
}

export function buildUnits(input: string, mode: PracticeMode, adapter: LanguageAdapter, cfg: Pick<WorksheetConfig, 'marks' | 'dedupe'>): ContentUnit[] {
  const entries = parseEntries(adapter.normalize(input)).map((e) => ({
    ...e,
    text: cfg.marks === 'hide' && adapter.stripMarks ? adapter.stripMarks(e.text) : e.text,
  }));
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
    units = entries.map((e) => ({ text: e.text.replace(/\s+/gu, ' ') }));
  }
  units = units.filter((u) => u.text.length > 0);
  if (cfg.dedupe && mode !== 'text') units = dedupe(units, (u) => u.text);
  return units;
}
