import { alphabeticLanguage } from './alphabetic';
import { danishLibrary } from '../library/danish';

export const danish = alphabeticLanguage({
  id: 'danish', name: 'Danish', nativeName: 'Dansk', locale: 'da',
  metrics: { extentSample: 'ÆØÅÉgjpqy' },
  notes: [
    "Æ, Ø and Å are separate letters at the end of the alphabet. Older names keep aa for å (Aalborg).",
  ],
  library: danishLibrary,
});
