import type { LanguageId } from '../engine/types';
import type { LanguageAdapter } from './types';
import { arabic } from './arabic';
import { hebrew } from './hebrew';
import { persian } from './persian';
import { thai } from './thai';
import { vietnamese } from './vietnamese';
import { amharic } from './amharic';
import { korean } from './korean';
import { japanese } from './japanese';
import { mandarin } from './mandarin';
import { hindi } from './hindi';
import { urdu } from './urdu';
import { punjabi } from './punjabi';
import { shahmukhi } from './shahmukhi';
import { french } from './french';
import { italian } from './italian';
import { german } from './german';
import { spanish } from './spanish';
import { portuguese } from './portuguese';
import { indonesian } from './indonesian';
import { tagalog } from './tagalog';
import { swedish } from './swedish';
import { danish } from './danish';
import { hungarian } from './hungarian';
import { romanian } from './romanian';
import { polish } from './polish';
import { turkish } from './turkish';
import { russian } from './russian';
import { greek } from './greek';
import { swahili } from './swahili';
import { somali } from './somali';
import { yoruba } from './yoruba';
import { twi } from './twi';
import { xhosa } from './xhosa';
import { zulu } from './zulu';

/** Registry: adding a language = writing one adapter, adding it here and placing it in a region below. */
export const LANGUAGES: Record<LanguageId, LanguageAdapter> = {
  arabic, hebrew, persian, urdu, thai, vietnamese, amharic, korean, japanese, mandarin, hindi, punjabi, shahmukhi,
  french, italian, german, spanish, portuguese, indonesian, tagalog, swedish, danish, hungarian, romanian, polish, turkish, russian, greek, swahili, somali, yoruba, twi, xhosa, zulu,
};

/**
 * How the language picker is grouped. Regions follow where the language is mainly written today;
 * Turkish is listed with the Middle East, Brazilian Portuguese with the Americas.
 */
export const LANGUAGE_REGIONS: { region: string; languages: LanguageId[] }[] = [
  { region: 'Europe', languages: ['french', 'german', 'italian', 'spanish', 'danish', 'swedish', 'polish', 'hungarian', 'romanian', 'greek', 'russian'] },
  { region: 'Middle East', languages: ['arabic', 'hebrew', 'persian', 'turkish'] },
  { region: 'South Asia', languages: ['hindi', 'urdu', 'punjabi', 'shahmukhi'] },
  { region: 'East Asia', languages: ['mandarin', 'japanese', 'korean'] },
  { region: 'Southeast Asia', languages: ['indonesian', 'tagalog', 'thai', 'vietnamese'] },
  { region: 'East Africa', languages: ['amharic', 'somali', 'swahili'] },
  { region: 'West Africa', languages: ['twi', 'yoruba'] },
  { region: 'Southern Africa', languages: ['xhosa', 'zulu'] },
  { region: 'Americas', languages: ['portuguese'] },
];
export const LANGUAGE_ORDER: LanguageId[] = LANGUAGE_REGIONS.flatMap((r) => r.languages);
export const UI_FONT = 'NotoSans.ttf';
export type { LanguageAdapter } from './types';
