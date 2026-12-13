import type { LanguageId } from '../engine/types';
import type { LibrarySet } from './types';
import { arabicLibrary } from './arabic';
import { hebrewLibrary } from './hebrew';
import { persianLibrary } from './persian';
import { thaiLibrary } from './thai';
import { vietnameseLibrary } from './vietnamese';
import { amharicLibrary } from './amharic';
import { koreanLibrary } from './korean';
import { japaneseLibrary } from './japanese';

export const LIBRARY: Record<LanguageId, LibrarySet[]> = {
  arabic: arabicLibrary, hebrew: hebrewLibrary, persian: persianLibrary, thai: thaiLibrary,
  vietnamese: vietnameseLibrary, amharic: amharicLibrary, korean: koreanLibrary, japanese: japaneseLibrary,
};
export { CATEGORY_ORDER, type LibrarySet, type LibraryCategory } from './types';
