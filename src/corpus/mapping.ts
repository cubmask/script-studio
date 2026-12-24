// Maps imported column headers onto corpus fields, accepting common alternative names.
import { CORPUS_FIELDS, type CorpusField } from './types';

const ALIASES: Record<CorpusField, string[]> = {
  native: ['nativetext', 'native', 'text', 'word', 'words', 'term', 'character', 'characters', 'char', 'kanji', 'hanzi', 'chinese', 'simplified', 'hangul', 'kana',
    'expression', 'vocab', 'vocabulary', 'front', 'target', 'item', 'script', 'letter', 'phrase', 'sentence', 'fidel'],
  transliteration: ['transliteration', 'translit', 'romanization', 'romanisation', 'romaji', 'rōmaji', 'romanized', 'romanised', 'rr', 'pinyin', 'latin', 'roman'],
  pronunciation: ['pronunciation', 'reading', 'readings', 'ipa', 'kana', 'hiragana', 'furigana', 'phonetic', 'phonetics', 'pron', 'yomi', 'sound'],
  english: ['english', 'meaning', 'meanings', 'translation', 'gloss', 'definition', 'back', 'en', 'eng'],
  family: ['characterfamily', 'family', 'group', 'series', 'class'],
  topic: ['topic', 'theme', 'category', 'lesson', 'unit', 'chapter'],
  level: ['level', 'difficulty', 'grade', 'stage'],
  source: ['source', 'reference', 'ref', 'origin', 'book'],
  tags: ['tags', 'tag', 'labels', 'label'],
};

const norm = (h: string) => h.normalize('NFKC').toLowerCase().replace(/[\s_\-.:()]+/g, '');

/** Column index for each field (-1 = not imported). Each column is used at most once; the first match wins. */
export type ColumnMapping = Record<CorpusField, number>;

export function emptyMapping(): ColumnMapping {
  return Object.fromEntries(CORPUS_FIELDS.map((f) => [f, -1])) as ColumnMapping;
}

export function autoMap(headers: string[]): ColumnMapping {
  const m = emptyMapping();
  const used = new Set<number>();
  const keys = headers.map(norm);
  for (const f of CORPUS_FIELDS) {
    for (const alias of ALIASES[f]) {
      const i = keys.findIndex((k, idx) => k === norm(alias) && !used.has(idx));
      if (i >= 0) { m[f] = i; used.add(i); break; }
    }
  }
  return m;
}

/** True when the first row looks like column names rather than data. */
export function looksLikeHeader(first: string[]): boolean {
  // A data row can contain a word like "book" or "class"; real headers name the native column or several fields.
  const m = autoMap(first);
  return m.native >= 0 || CORPUS_FIELDS.filter((f) => m[f] >= 0).length >= 2;
}

/** Mapping for a file without a header row: native, reading, meaning, like the bar syntax. */
export function positionalMapping(columns: number): ColumnMapping {
  const m = emptyMapping();
  if (columns > 0) m.native = 0;
  if (columns > 1) m.pronunciation = 1;
  if (columns > 2) m.english = 2;
  return m;
}
