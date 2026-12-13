import type { LanguageId } from '../engine/types';

/** Fields of one vocabulary entry. Names follow the CSV schema in the brief. */
export const CORPUS_FIELDS = ['native', 'transliteration', 'pronunciation', 'english', 'family', 'topic', 'level', 'source', 'tags'] as const;
export type CorpusField = (typeof CORPUS_FIELDS)[number];

export const FIELD_HEADERS: Record<CorpusField, string> = {
  native: 'Native_Text', transliteration: 'Transliteration', pronunciation: 'Pronunciation', english: 'English',
  family: 'Character_Family', topic: 'Topic', level: 'Level', source: 'Source', tags: 'Tags',
};
export const FIELD_LABELS: Record<CorpusField, string> = {
  native: 'Native text', transliteration: 'Transliteration', pronunciation: 'Pronunciation', english: 'English',
  family: 'Character family', topic: 'Topic', level: 'Level', source: 'Source', tags: 'Tags',
};

export interface CorpusEntry {
  id: string;
  native: string;
  transliteration?: string;
  pronunciation?: string;
  english?: string;
  family?: string;
  topic?: string;
  level?: string;
  source?: string;
  tags: string[];
}

/** A named vocabulary collection for one language; also used as a saved learning set. */
export interface Collection {
  id: string;
  language: LanguageId;
  name: string;
  entries: CorpusEntry[];
  created: number;
  updated: number;
}

export type TextField = Exclude<CorpusField, 'native' | 'tags'>;
export const TEXT_FIELDS: TextField[] = ['transliteration', 'pronunciation', 'english', 'family', 'topic', 'level', 'source'];
