import { alphabeticLanguage } from './alphabetic';
import { hungarianLibrary } from '../library/hungarian';

export const hungarian = alphabeticLanguage({
  id: 'hungarian', name: 'Hungarian', nativeName: 'Magyar', locale: 'hu',
  metrics: { extentSample: 'ŐŰÁÉÍÓÖÚÜgjpqy' },
  notes: [
    "The acute and double acute (ő, ű) mark long vowels and are part of the spelling.",
    "Double letters such as cs, gy, sz count as one letter of the alphabet but take one cell per letter on square grids.",
  ],
  library: hungarianLibrary,
});
