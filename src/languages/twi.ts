import { alphabeticLanguage } from './alphabetic';
import { twiLibrary } from '../library/twi';

export const twi = alphabeticLanguage({
  id: 'twi', name: 'Twi', nativeName: 'Twi', locale: 'tw',
  metrics: { extentSample: 'ƐƆɛɔgjpy' },
  notes: [
    "Asante Twi spelling with the open vowels ɛ and ɔ (capitals Ɛ, Ɔ). Akuapem and Fante spellings differ in places.",
    "Tone is not written in standard spelling.",
  ],
  library: twiLibrary,
});
