import { alphabeticLanguage, stripCombining } from './alphabetic';
import { tagalogLibrary } from '../library/tagalog';

export const tagalog = alphabeticLanguage({
  id: 'tagalog', name: 'Tagalog', nativeName: 'Tagalog', locale: 'tl',
  metrics: { extentSample: 'ÁÀÂÑgjpqy' },
  marks: { label: 'Pronunciation marks', note: 'Removes the dictionary stress and glottal-stop accents (á, à, â). Everyday writing leaves them out. Ñ is a letter and is kept.' },
  stripMarks: stripCombining(/[\u0300\u0301\u0302]/gu),
  notes: [
    "The modern Filipino alphabet has 28 letters, including ñ and ng. Ng is one letter but uses two cells on square grids.",
    "Stress and glottal-stop accents only appear in dictionaries and learner texts; they can be hidden in Settings.",
  ],
  library: tagalogLibrary,
});
