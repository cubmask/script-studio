import { alphabeticLanguage } from './alphabetic';
import { italianLibrary } from '../library/italian';

export const italian = alphabeticLanguage({
  id: 'italian', name: 'Italian', nativeName: 'Italiano', locale: 'it',
  metrics: { extentSample: 'ÀÈÉÌÒÙgjpqy' },
  notes: [
    "The accent on a final vowel shows stress; è (open) and é (closed) are different letters in careful writing.",
    "J, K, W, X and Y only appear in borrowed words and names.",
  ],
  library: italianLibrary,
});
