// Anki-compatible CSV export. Columns follow the schema in the brief; file headers follow the
// Anki manual's "Importing text files" section (Anki 2.1.54+), so Anki picks up separator, columns and tags.
import type { LanguageAdapter } from '../languages/types';
import { graphemes } from '../engine/text';
import { toDelimited } from './csv';
import { readingOf } from './collections';
import type { CorpusEntry } from './types';

export const ANKI_COLUMNS = ['Card_ID', 'Language', 'Script', 'Exercise_Type', 'Front', 'Back', 'Native_Text', 'Pronunciation',
  'Transliteration', 'English', 'Character_Family', 'Difficulty', 'Tags'] as const;

export type EntryKind = 'character' | 'word' | 'sentence';
export type CardType =
  | 'char-sound' | 'sound-char' | 'char-meaning' | 'word-pronunciation' | 'word-meaning' | 'write-from-memory' | 'confusion' | 'sentence-reading';

export interface CardTypeInfo { id: CardType; label: string; needs: string; applies: EntryKind[] }
export const CARD_TYPES: CardTypeInfo[] = [
  { id: 'char-sound', label: 'Character → Sound', needs: 'a pronunciation or transliteration', applies: ['character'] },
  { id: 'sound-char', label: 'Sound → Character', needs: 'a pronunciation or transliteration', applies: ['character'] },
  { id: 'char-meaning', label: 'Character → Meaning', needs: 'an English meaning', applies: ['character'] },
  { id: 'word-pronunciation', label: 'Word → Pronunciation', needs: 'a pronunciation or transliteration', applies: ['word'] },
  { id: 'word-meaning', label: 'Word → Meaning', needs: 'an English meaning', applies: ['word'] },
  { id: 'write-from-memory', label: 'Writing from memory', needs: 'a meaning or a pronunciation', applies: ['character', 'word'] },
  { id: 'confusion', label: 'Confusion pairs', needs: 'a pronunciation and another character in the same Character_Family', applies: ['character'] },
  { id: 'sentence-reading', label: 'Sentence reading', needs: 'a pronunciation or a meaning', applies: ['sentence'] },
];

const SENTENCE_END = /[.!?。！？؟።?!।]\s*$/u;
/** Character = one grapheme; sentence = several words or sentence-final punctuation; otherwise a word. */
export function entryKind(native: string, adapter: LanguageAdapter): EntryKind {
  const t = native.trim();
  if (graphemes(t, adapter.locale).filter((g) => /\S/.test(g)).length === 1) return 'character';
  if (SENTENCE_END.test(t)) return 'sentence';
  const spaced = t.split(/[\s፡]+/u).filter(Boolean).length;
  if (spaced >= 3) return 'sentence';
  if (spaced === 1 && (adapter.script === 'Thai' || adapter.script === 'Jpan' || adapter.script === 'Hans') && adapter.words(t).length >= 4) return 'sentence';
  return 'word';
}

/** FNV-1a, so the same card keeps the same id across exports and Anki updates instead of duplicating. */
function hash(s: string): string {
  let h = 0x811c9dc5;
  for (const ch of s) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36).padStart(7, '0');
}
const tagSafe = (t: string) => t.trim().replace(/\s+/g, '_');

export interface AnkiOptions { types: CardType[]; ankiHeaders: boolean; deck?: string }
export interface AnkiResult { csv: string; cards: number; perType: Record<CardType, { made: number; skipped: number }> }

export function buildAnkiCsv(entries: CorpusEntry[], adapter: LanguageAdapter, opts: AnkiOptions): AnkiResult {
  const perType = Object.fromEntries(CARD_TYPES.map((t) => [t.id, { made: 0, skipped: 0 }])) as AnkiResult['perType'];
  const rows: string[][] = [];
  const lang = adapter.id;
  const add = (type: CardType, e: CorpusEntry, front: string, back: string, extraKey = '') => {
    const info = CARD_TYPES.find((t) => t.id === type)!;
    rows.push([
      `ss-${lang}-${type}-${hash(e.native + '\u0000' + extraKey)}`, adapter.name, adapter.script, info.label, front, back,
      e.native, e.pronunciation ?? '', e.transliteration ?? '', e.english ?? '', e.family ?? '', e.level ?? '',
      [...e.tags.map(tagSafe), 'script-studio', lang, type].join(' '),
    ]);
    perType[type].made++;
  };
  const kinds = new Map(entries.map((e) => [e, entryKind(e.native, adapter)]));
  const families = new Map<string, CorpusEntry[]>();
  for (const e of entries) if (e.family && kinds.get(e) === 'character') families.set(e.family, [...(families.get(e.family) ?? []), e]);

  for (const type of opts.types) {
    const info = CARD_TYPES.find((t) => t.id === type)!;
    for (const e of entries) {
      if (!info.applies.includes(kinds.get(e)!)) continue;
      const sound = readingOf(e);
      const meaning = e.english ?? '';
      const skip = () => { perType[type].skipped++; };
      switch (type) {
        case 'char-sound': case 'word-pronunciation':
          if (!sound) { skip(); break; }
          add(type, e, e.native, meaning ? `${sound} · ${meaning}` : sound); break;
        case 'sound-char':
          if (!sound) { skip(); break; }
          add(type, e, sound, e.native); break;
        case 'char-meaning': case 'word-meaning':
          if (!meaning) { skip(); break; }
          add(type, e, e.native, sound ? `${meaning} · ${sound}` : meaning); break;
        case 'write-from-memory':
          if (!meaning && !sound) { skip(); break; }
          add(type, e, `Write: ${[meaning, sound && `(${sound})`].filter(Boolean).join(' ')}`, e.native); break;
        case 'sentence-reading':
          if (!meaning && !sound) { skip(); break; }
          add(type, e, e.native, [sound, meaning].filter(Boolean).join(' · ')); break;
        case 'confusion': {
          const group = e.family ? families.get(e.family) ?? [] : [];
          if (!sound || group.length < 2) { skip(); break; }
          const other = group[(group.indexOf(e) + 1) % group.length];
          const pair = hash(e.native) < hash(other.native) ? [e.native, other.native] : [other.native, e.native];
          add(type, e, `Which is “${sound}”?  ${pair[0]}   ${pair[1]}`, e.native, other.native); break;
        }
      }
    }
  }

  const lines: string[] = [];
  if (opts.ankiHeaders) {
    lines.push('#separator:Comma', '#html:false', `#columns:${ANKI_COLUMNS.join(',')}`, `#tags column:${ANKI_COLUMNS.length}`);
    if (opts.deck?.trim()) lines.push(`#deck:${opts.deck.trim()}`);
  }
  const body = toDelimited(opts.ankiHeaders ? rows : [[...ANKI_COLUMNS], ...rows]);
  const csv = (lines.length ? lines.join('\r\n') + '\r\n' : '') + (rows.length || !opts.ankiHeaders ? body : '');
  return { csv, cards: rows.length, perType };
}
