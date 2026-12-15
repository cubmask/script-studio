import { alphabeticLanguage } from './alphabetic';
import { germanLibrary } from '../library/german';

export const german = alphabeticLanguage({
  id: 'german', name: 'German', nativeName: 'Deutsch', locale: 'de',
  metrics: { extentSample: 'ÄÖÜẞßgjpqy' },
  notes: [
    "Nouns start with a capital letter. ß has a capital form (ẞ), although most print writes SS in capitals.",
    "Typed ae, oe, ue are left as they are; type ä, ö, ü to practise the umlaut letters.",
  ],
  library: germanLibrary,
});
