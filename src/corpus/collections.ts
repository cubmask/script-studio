// Pure corpus operations: import, duplicate handling, filtering, worksheet text and CSV export.
import type { LanguageAdapter } from '../languages/types';
import { parseEntries } from '../engine/content';
import { toDelimited } from './csv';
import type { ColumnMapping } from './mapping';
import { CORPUS_FIELDS, FIELD_HEADERS, TEXT_FIELDS, type Collection, type CorpusEntry, type TextField } from './types';

const dedupe = (xs: string[]) => [...new Set(xs)];
let counter = 0;
export const newId = (prefix = 'e') => `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Splits a tag cell: commas or semicolons if present, otherwise whitespace (Anki style). */
export function splitTags(cell: string): string[] {
  const t = cell.trim();
  if (!t) return [];
  const parts = /[,;]/.test(t) ? t.split(/[,;]/) : t.split(/\s+/);
  return dedupe(parts.map((p) => p.trim()).filter(Boolean));
}

export interface RowImport { entries: CorpusEntry[]; skippedEmpty: number }

/** Turns parsed rows into entries using the column mapping. Values are kept verbatim except NFC and trimming. */
export function rowsToEntries(rows: string[][], mapping: ColumnMapping, hasHeader: boolean, extraTags: string[] = []): RowImport {
  const entries: CorpusEntry[] = [];
  let skippedEmpty = 0;
  for (const row of hasHeader ? rows.slice(1) : rows) {
    const cell = (i: number) => (i >= 0 && i < row.length ? row[i].normalize('NFC').trim() : '');
    const native = cell(mapping.native);
    if (!native) { skippedEmpty++; continue; }
    const e: CorpusEntry = { id: newId(), native, tags: dedupe([...splitTags(cell(mapping.tags)), ...extraTags]) };
    for (const f of TEXT_FIELDS) { const v = cell(mapping[f]); if (v) e[f] = v; }
    entries.push(e);
  }
  return { entries, skippedEmpty };
}

export type TxtSplit = 'lines' | 'words' | 'characters';

/** Plain-text import: one entry per line (with optional `text | reading | meaning`), or every word / character. */
export function textToEntries(text: string, split: TxtSplit, adapter: LanguageAdapter, extraTags: string[] = []): CorpusEntry[] {
  const clean = adapter.normalize(text.replace(/^﻿/, ''));
  if (split === 'lines') {
    return parseEntries(clean).map((u) => ({
      id: newId(), native: u.text,
      tags: dedupe([...extraTags, ...(u.speaker ? [`${SPEAKER_TAG}${u.speaker}`] : []), ...(u.gaps ?? []).map((g) => `${TARGET_TAG}${g}`)]),
      ...(u.reading ? { pronunciation: u.reading } : {}), ...(u.translit ? { transliteration: u.translit } : {}), ...(u.meaning ? { english: u.meaning } : {}),
    }));
  }
  const body = clean.split(/\r?\n/).map((l) => l.split('|')[0]).join('\n');
  const units = split === 'words' ? body.split(/\n/).flatMap((l) => adapter.words(l)) : adapter.characters(body);
  return dedupe(units).map((native) => ({ id: newId(), native, tags: [...extraTags] }));
}

export const entryKey = (native: string) => native.normalize('NFC').trim();

export interface Conflict { native: string; field: TextField; kept: string; incoming: string }
export interface MergeResult {
  entries: CorpusEntry[];
  added: number;
  /** Incoming rows whose native text was already present (in the collection or earlier in the file). */
  duplicates: number;
  /** Empty fields of existing entries that the import filled in. */
  filled: number;
  /** Fields where the import had a different value; the existing value was kept. */
  conflicts: Conflict[];
}

/**
 * Adds incoming entries. With policy 'merge' an entry whose native text already exists is not added again:
 * existing values are never overwritten, empty fields are filled, and tags are combined. Differences are reported.
 * With 'keep-both' every incoming row is added.
 */
export function mergeEntries(existing: CorpusEntry[], incoming: CorpusEntry[], policy: 'merge' | 'keep-both' = 'merge'): MergeResult {
  const entries = existing.map((e) => ({ ...e, tags: [...e.tags] }));
  const res: MergeResult = { entries, added: 0, duplicates: 0, filled: 0, conflicts: [] };
  const index = new Map<string, CorpusEntry>();
  for (const e of entries) if (!index.has(entryKey(e.native))) index.set(entryKey(e.native), e);
  for (const inc of incoming) {
    const key = entryKey(inc.native);
    const found = index.get(key);
    if (found && policy === 'merge') {
      res.duplicates++;
      for (const f of TEXT_FIELDS) {
        const v = inc[f];
        if (!v) continue;
        if (!found[f]) { found[f] = v; res.filled++; }
        else if (found[f] !== v) res.conflicts.push({ native: found.native, field: f, kept: found[f]!, incoming: v });
      }
      found.tags = dedupe([...found.tags, ...inc.tags]);
      continue;
    }
    if (found) res.duplicates++;
    const copy = { ...inc, tags: [...inc.tags] };
    entries.push(copy);
    if (!found) index.set(key, copy);
    res.added++;
  }
  return res;
}

/** Entries whose native text appears more than once (for the duplicate check in the manager). */
export function findDuplicates(entries: CorpusEntry[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const e of entries) counts.set(entryKey(e.native), (counts.get(entryKey(e.native)) ?? 0) + 1);
  return new Map([...counts].filter(([, n]) => n > 1));
}

export interface EntryFilter { query?: string; tag?: string; topic?: string; level?: string; family?: string }

export function filterEntries(entries: CorpusEntry[], f: EntryFilter): CorpusEntry[] {
  const q = f.query?.normalize('NFC').trim().toLowerCase();
  return entries.filter((e) =>
    (!f.tag || e.tags.includes(f.tag)) && (!f.topic || e.topic === f.topic) && (!f.level || e.level === f.level) && (!f.family || e.family === f.family) &&
    (!q || [e.native, e.transliteration, e.pronunciation, e.english, ...e.tags].some((v) => v?.toLowerCase().includes(q))));
}

export interface Facets { tags: string[]; topics: string[]; levels: string[]; families: string[] }
export function facets(entries: CorpusEntry[]): Facets {
  const uniq = (xs: (string | undefined)[]) => dedupe(xs.filter((x): x is string => !!x)).sort((a, b) => a.localeCompare(b));
  return { tags: uniq(entries.flatMap((e) => e.tags)), topics: uniq(entries.map((e) => e.topic)), levels: uniq(entries.map((e) => e.level)), families: uniq(entries.map((e) => e.family)) };
}

/** The reading printed on worksheets: pronunciation, transliteration, or both when they differ. */
export function readingOf(e: Pick<CorpusEntry, 'pronunciation' | 'transliteration'>): string {
  const parts = dedupe([e.pronunciation, e.transliteration].filter((x): x is string => !!x));
  return parts.join(' · ');
}

const bar = (s: string) => s.replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ');
/** Tags that carry a dialogue speaker and recall targets (set when a generated script is saved). */
export const SPEAKER_TAG = 'speaker:';
export const TARGET_TAG = 'target:';
const tagged = (e: CorpusEntry, prefix: string) => e.tags.filter((t) => t.startsWith(prefix)).map((t) => t.slice(prefix.length)).filter(Boolean);
/** Wraps the first occurrence of each target in {braces}, longest first, never inside a mark already placed. */
export function markTargets(text: string, targets: string[]): string {
  let out = text;
  for (const t of [...targets].sort((a, b) => b.length - a.length)) {
    const parts = out.split(/(\{[^{}]*\})/u);
    const i = parts.findIndex((p) => !p.startsWith('{') && p.includes(t));
    if (i >= 0) { parts[i] = parts[i].replace(t, `{${t}}`); out = parts.join(''); }
  }
  return out;
}
/**
 * Editor text in the `native | pronunciation | meaning | speaker | transliteration` syntax, so worksheets print the user's own data verbatim.
 * Pronunciation and transliteration stay in their own fields so each can be hidden on its own.
 * Recall targets saved as tags come back as {braces}.
 */
export function entriesToWorksheetText(entries: CorpusEntry[]): string {
  return entries.map((e) => {
    const p = e.pronunciation ?? '', m = e.english ?? '', sp = tagged(e, SPEAKER_TAG)[0] ?? '';
    const t = e.transliteration && e.transliteration !== p ? e.transliteration : '';
    const native = markTargets(bar(e.native).replace(/[{}]/g, ''), tagged(e, TARGET_TAG));
    const fields = [native, bar(p), bar(m), bar(sp), bar(t)];
    while (fields.length > 1 && !fields[fields.length - 1]) fields.pop();
    return fields.join(' | ');
  }).join('\n');
}

/** CSV with the brief's column names, UTF-8, one row per entry. */
export function collectionToCsv(entries: CorpusEntry[]): string {
  const rows = [CORPUS_FIELDS.map((f) => FIELD_HEADERS[f])];
  for (const e of entries) rows.push(CORPUS_FIELDS.map((f) => (f === 'tags' ? e.tags.join(', ') : e[f] ?? '')));
  return toDelimited(rows);
}

/** Unicode script property names covering each ISO 15924 code used by the adapters. */
const SCRIPT_PROPS: Record<string, string[]> = {
  Arab: ['Arabic'], Hebr: ['Hebrew'], Thai: ['Thai'], Latn: ['Latin'], Ethi: ['Ethiopic'], Hang: ['Hangul'], Jpan: ['Hiragana', 'Katakana', 'Han'], Hans: ['Han'], Deva: ['Devanagari'], Guru: ['Gurmukhi'], Cyrl: ['Cyrillic'], Grek: ['Greek'],
};
/** Native texts that contain none of the selected language's script, e.g. a column mapped wrongly or the wrong language chosen. */
export function foreignScriptEntries(entries: CorpusEntry[], adapter: LanguageAdapter): CorpusEntry[] {
  const props = SCRIPT_PROPS[adapter.script];
  if (!props) return [];
  const re = new RegExp(props.map((p) => `\\p{Script=${p}}`).join('|'), 'u');
  return entries.filter((e) => !re.test(e.native));
}

export function newCollection(language: Collection['language'], name: string, entries: CorpusEntry[] = []): Collection {
  const now = Date.now();
  return { id: newId('c'), language, name: name.trim() || 'Untitled collection', entries, created: now, updated: now };
}
