import { alphabeticLanguage } from './alphabetic';
import { somaliLibrary } from '../library/somali';

export const somali = alphabeticLanguage({
  id: 'somali', name: 'Somali', nativeName: 'Af-Soomaali', locale: 'so',
  metrics: { extentSample: 'ÅÉgjpqy' },
  notes: [
    "The official Latin spelling (1972): c and x stand for throat sounds, q is a deep k, and long vowels are written twice.",
    "The apostrophe marks a glottal stop and stays with the word (su'aal).",
  ],
  library: somaliLibrary,
});
