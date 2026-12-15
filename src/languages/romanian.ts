import { alphabeticLanguage } from './alphabetic';
import { romanianLibrary } from '../library/romanian';

export const romanian = alphabeticLanguage({
  id: 'romanian', name: 'Romanian', nativeName: 'Română', locale: 'ro',
  metrics: { extentSample: 'ĂÂÎȘȚgjpqy' },
  // Older keyboards type ş/ţ with a cedilla; Romanian uses a comma below (ș/ț).
  normalize: (t) => t.replace(/ş/g, 'ș').replace(/Ş/g, 'Ș').replace(/ţ/g, 'ț').replace(/Ţ/g, 'Ț'),
  notes: [
    "Ș and Ț take a comma below. Letters typed with a cedilla (ş, ţ) on older keyboards are converted to the correct comma forms.",
    "Â and Î spell the same sound: â inside a word, î at the start or end.",
  ],
  library: romanianLibrary,
});
