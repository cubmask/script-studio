import { alphabeticLanguage } from './alphabetic';
import { xhosaLibrary } from '../library/xhosa';

export const xhosa = alphabeticLanguage({
  id: 'xhosa', name: 'Xhosa', nativeName: 'isiXhosa', locale: 'xh',
  metrics: { extentSample: 'ÅÉgjpqy' },
  notes: [
    "C, q and x stand for the three clicks; combinations such as gq, nx or ngc change the click.",
    "Prefixes are written joined to the word, with a capital on the stem of names (uMvulo, eMonti).",
  ],
  library: xhosaLibrary,
});
