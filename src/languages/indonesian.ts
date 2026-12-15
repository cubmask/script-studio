import { alphabeticLanguage } from './alphabetic';
import { indonesianLibrary } from '../library/indonesian';

export const indonesian = alphabeticLanguage({
  id: 'indonesian', name: 'Indonesian', nativeName: 'Bahasa Indonesia', locale: 'id',
  metrics: { extentSample: 'ÅÉgjpqy' },
  notes: [
    "Written in plain Latin letters without accents, and read almost exactly as spelled.",
    "The letter e stands for two sounds (a schwa and é); dictionaries may mark é, which prints as typed.",
  ],
  library: indonesianLibrary,
});
