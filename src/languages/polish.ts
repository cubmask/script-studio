import { alphabeticLanguage } from './alphabetic';
import { polishLibrary } from '../library/polish';

export const polish = alphabeticLanguage({
  id: 'polish', name: 'Polish', nativeName: 'Polski', locale: 'pl',
  metrics: { extentSample: 'ĄĘĆŁŃÓŚŹŻgjpqy' },
  notes: [
    "Ą and ę carry an ogonek (a small hook below); ł is a separate letter, said like English w.",
    "Some sounds have two spellings (ż / rz, u / ó, h / ch), which the similar-letters set practises.",
  ],
  library: polishLibrary,
});
