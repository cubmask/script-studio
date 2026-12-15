import { alphabeticLanguage } from './alphabetic';
import { swahiliLibrary } from '../library/swahili';

export const swahili = alphabeticLanguage({
  id: 'swahili', name: 'Swahili', nativeName: 'Kiswahili', locale: 'sw',
  metrics: { extentSample: 'ÅÉgjpqy' },
  notes: [
    "Written in plain Latin letters and read as spelled. Q and x are not used; c only appears in ch.",
    "The apostrophe in ng' (ng'ombe) is part of the spelling and stays with the word.",
  ],
  library: swahiliLibrary,
});
