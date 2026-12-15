import { alphabeticLanguage } from './alphabetic';
import { zuluLibrary } from '../library/zulu';

export const zulu = alphabeticLanguage({
  id: 'zulu', name: 'Zulu', nativeName: 'isiZulu', locale: 'zu',
  metrics: { extentSample: 'ÅÉgjpqy' },
  notes: [
    "C, q and x stand for the three clicks; combinations such as gq or nx change the click.",
    "Prefixes are written joined to the word, with a capital on the stem of names (uMsombuluko, eGoli).",
  ],
  library: zuluLibrary,
});
