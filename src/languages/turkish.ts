import { alphabeticLanguage } from './alphabetic';
import { turkishLibrary } from '../library/turkish';

export const turkish = alphabeticLanguage({
  id: 'turkish', name: 'Turkish', nativeName: 'Türkçe', locale: 'tr',
  metrics: { extentSample: 'ÇĞİÖŞÜÂgjpqy' },
  notes: [
    "Turkish has a dotted i (i, İ) and a dotless ı (ı, I) as separate letters. Capitals follow Turkish rules, so i becomes İ.",
    "Letters are read as spelled; ğ is never at the start of a word.",
  ],
  library: turkishLibrary,
});
