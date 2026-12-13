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

/** Registry: adding a language = writing one adapter and adding it here. */
export const LANGUAGES: Record<LanguageId, LanguageAdapter> = {
  arabic, hebrew, persian, thai, vietnamese, amharic, korean, japanese,
};
export const LANGUAGE_ORDER: LanguageId[] = ['arabic', 'hebrew', 'persian', 'thai', 'vietnamese', 'amharic', 'korean', 'japanese'];
export const UI_FONT = 'NotoSans.ttf';
export type { LanguageAdapter } from './types';
