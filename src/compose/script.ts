// Converts generated scripts to worksheet text and to collections, and back, so they can be tested later.
import type { LanguageAdapter } from '../languages/types';
import type { CorpusEntry } from '../corpus/types';
import { markTargets, newCollection, newId, readingOf, SPEAKER_TAG, TARGET_TAG } from '../corpus/collections';
import type { Collection } from '../corpus/types';
import type { GeneratedScript, ScriptKind, ScriptLine } from './types';

const clean = (s: string | undefined) => (s ?? '').replace(/\|/g, '/').replace(/[{}]/g, '').replace(/\s*\n\s*/g, ' ').trim();

/** Editor lines: `text with {targets} |  | meaning | speaker | romanisation`. The romanisation is a transliteration, as in saved collections. */
export function scriptToWorksheetText(lines: ScriptLine[]): string {
  return lines.map((l) => {
    const fields = [markTargets(clean(l.text), l.targets.map(clean)), '', clean(l.meaning), clean(l.speaker), clean(l.reading)];
    while (fields.length > 1 && !fields[fields.length - 1]) fields.pop();
    return fields.join(' | ');
  }).join('\n');
}


/** A saved script is a collection whose entries are its lines in order, tagged with the kind, speaker and targets. */
export function scriptToCollection(s: GeneratedScript, name: string): Collection {
  const source = s.engine === 'claude' ? `Written by Claude${s.model ? ` (${s.model})` : ''}` : 'Arranged from my corpus';
  const entries: CorpusEntry[] = s.lines.map((l, i) => ({
    id: newId(), native: l.text, tags: [s.kind, `line:${i + 1}`, ...(l.speaker ? [`${SPEAKER_TAG}${l.speaker}`] : []), ...l.targets.map((t) => `${TARGET_TAG}${t}`)],
    topic: s.title, source,
    ...(l.reading ? { transliteration: l.reading } : {}), ...(l.meaning ? { english: l.meaning } : {}),
  }));
  return newCollection(s.language, name || s.title, entries);
}

export function scriptKindOf(c: Collection): ScriptKind | null {
  const kinds = new Set(c.entries.map((e) => e.tags.find((t) => t === 'dialogue' || t === 'story')));
  return kinds.size === 1 ? ([...kinds][0] as ScriptKind | undefined) ?? null : null;
}

/** Restores the lines of a saved script (or reads any collection as lines). */
export function collectionToLines(entries: CorpusEntry[]): ScriptLine[] {
  return entries.map((e) => ({
    text: e.native, reading: readingOf(e) || undefined, meaning: e.english,
    speaker: e.tags.find((t) => t.startsWith(SPEAKER_TAG))?.slice(SPEAKER_TAG.length),
    targets: e.tags.filter((t) => t.startsWith(TARGET_TAG)).map((t) => t.slice(TARGET_TAG.length)),
  }));
}

/** Plain-text copy for sharing or printing outside the app. */
export function scriptToPlainText(s: GeneratedScript, adapter: LanguageAdapter): string {
  const head = `${s.title} (${adapter.name} ${s.kind})`;
  const body = s.lines.map((l) => [`${l.speaker ? `${l.speaker}: ` : ''}${l.text}`, l.reading, l.meaning].filter(Boolean).join('\n    ')).join('\n');
  return `${head}\n\n${body}\n`;
}
