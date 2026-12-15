import { alphabeticLanguage } from './alphabetic';
import { spanishLibrary } from '../library/spanish';

export const spanish = alphabeticLanguage({
  id: 'spanish', name: 'Spanish', nativeName: 'Español', locale: 'es',
  metrics: { extentSample: 'ÁÉÍÓÚÑgjpqy¿¡' },
  notes: [
    "Accents mark stress and tell words apart (si / sí), so they always print. Ñ is its own letter.",
    "Questions and exclamations open with ¿ and ¡, which print as typed.",
  ],
  library: spanishLibrary,
});
