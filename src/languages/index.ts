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
import { hindi } from './hindi';
import { urdu } from './urdu';
import { punjabi } from './punjabi';
import { shahmukhi } from './shahmukhi';

/** Registry: adding a language = writing one adapter and adding it here. */
export const LANGUAGES: Record<LanguageId, LanguageAdapter> = {
  arabic, hebrew, persian, urdu, thai, vietnamese, amharic, korean, japanese, hindi, punjabi, shahmukhi,
};
export const LANGUAGE_ORDER: LanguageId[] = ['arabic', 'hebrew', 'persian', 'urdu', 'hindi', 'punjabi', 'shahmukhi', 'thai', 'vietnamese', 'amharic', 'korean', 'japanese'];
export const UI_FONT = 'NotoSans.ttf';
export type { LanguageAdapter } from './types';
