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
import { mandarinLibrary } from './mandarin';
import { hindiLibrary } from './hindi';
import { urduLibrary } from './urdu';
import { punjabiLibrary } from './punjabi';
import { shahmukhiLibrary } from './shahmukhi';
import { frenchLibrary } from './french';
import { italianLibrary } from './italian';
import { germanLibrary } from './german';
import { spanishLibrary } from './spanish';
import { portugueseLibrary } from './portuguese';
import { indonesianLibrary } from './indonesian';
import { tagalogLibrary } from './tagalog';
import { swedishLibrary } from './swedish';
import { danishLibrary } from './danish';
import { hungarianLibrary } from './hungarian';
import { romanianLibrary } from './romanian';
import { polishLibrary } from './polish';
import { turkishLibrary } from './turkish';
import { russianLibrary } from './russian';
import { greekLibrary } from './greek';
import { swahiliLibrary } from './swahili';
import { somaliLibrary } from './somali';
import { yorubaLibrary } from './yoruba';
import { twiLibrary } from './twi';
import { xhosaLibrary } from './xhosa';
import { zuluLibrary } from './zulu';

export const LIBRARY: Record<LanguageId, LibrarySet[]> = {
  arabic: arabicLibrary, hebrew: hebrewLibrary, persian: persianLibrary, thai: thaiLibrary,
  vietnamese: vietnameseLibrary, amharic: amharicLibrary, korean: koreanLibrary, japanese: japaneseLibrary, mandarin: mandarinLibrary,
  urdu: urduLibrary, hindi: hindiLibrary, punjabi: punjabiLibrary, shahmukhi: shahmukhiLibrary,
  french: frenchLibrary, italian: italianLibrary, german: germanLibrary, spanish: spanishLibrary, portuguese: portugueseLibrary, indonesian: indonesianLibrary, tagalog: tagalogLibrary, swedish: swedishLibrary, danish: danishLibrary, hungarian: hungarianLibrary, romanian: romanianLibrary, polish: polishLibrary, turkish: turkishLibrary, russian: russianLibrary, greek: greekLibrary, swahili: swahiliLibrary, somali: somaliLibrary, yoruba: yorubaLibrary, twi: twiLibrary, xhosa: xhosaLibrary, zulu: zuluLibrary,
};
export { CATEGORY_ORDER, type LibrarySet, type LibraryCategory } from './types';
