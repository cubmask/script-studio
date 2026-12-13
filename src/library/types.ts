import type { PracticeMode } from '../engine/types';

export type LibraryCategory =
  | 'Script inventory' | 'Character families' | 'Vowels and diacritics' | 'Combinations'
  | 'Similar characters' | 'Beginner vocabulary' | 'Numbers' | 'Days and time' | 'Everyday expressions' | 'Beginner sentences';

export const CATEGORY_ORDER: LibraryCategory[] = [
  'Script inventory', 'Character families', 'Vowels and diacritics', 'Combinations', 'Similar characters',
  'Beginner vocabulary', 'Numbers', 'Days and time', 'Everyday expressions', 'Beginner sentences',
];

export interface LibrarySet {
  id: string;
  title: string;
  category: LibraryCategory;
  /** Practice mode the set is designed for. */
  mode: PracticeMode;
  /** One item per line, `native | reading | meaning` (reading and meaning optional). */
  lines: string;
  /** Where the content comes from, shown in the UI. */
  source: string;
}

export const SRC_UNICODE = 'Unicode Standard 16.0 script charts';
export const SRC_AUTHORED = 'Written for Script Studio from standard beginner textbook vocabulary; romanisations are learner aids, not an official dataset';
