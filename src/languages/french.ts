import { alphabeticLanguage } from './alphabetic';
import { frenchLibrary } from '../library/french';

export const french = alphabeticLanguage({
  id: 'french', name: 'French', nativeName: 'Français', locale: 'fr',
  metrics: { extentSample: 'ÂÊÎÔÛÇgjpqy' },
  notes: [
    "Accents and the cedilla are part of the spelling, so they always print. Œ and Æ are single letters.",
    "Words keep their apostrophes and hyphens in Word mode (l'eau, peut-être).",
    "French print puts a space before ? ! : ; which is kept as typed.",
  ],
  library: frenchLibrary,
});
