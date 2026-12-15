import { alphabeticLanguage } from './alphabetic';
import { swedishLibrary } from '../library/swedish';

export const swedish = alphabeticLanguage({
  id: 'swedish', name: 'Swedish', nativeName: 'Svenska', locale: 'sv',
  metrics: { extentSample: 'ÅÄÖÉgjpqy' },
  notes: [
    "Å, Ä and Ö are separate letters that come at the end of the alphabet.",
  ],
  library: swedishLibrary,
});
