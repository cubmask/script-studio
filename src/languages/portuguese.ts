import { alphabeticLanguage } from './alphabetic';
import { portugueseLibrary } from '../library/portuguese';

export const portuguese = alphabeticLanguage({
  id: 'portuguese', name: 'Portuguese (Brazil)', nativeName: 'Português', locale: 'pt-BR',
  metrics: { extentSample: 'ÁÂÃÉÊÕÇgjpqy' },
  notes: [
    "Brazilian spelling and vocabulary (cachorro, ônibus). The tilde marks a nasal vowel; the acute and circumflex mark stress.",
    "Audio looks for a Brazilian voice first and only then another Portuguese voice.",
  ],
  library: portugueseLibrary,
});
