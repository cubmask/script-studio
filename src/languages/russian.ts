import { authoredStrokeOrder } from './common';
import { alphabeticLanguage, FONTS, stripCombining } from './alphabetic';
import { russianLibrary } from '../library/russian';
import { romanizeRussian } from '../translit/alphabetic';

export const russian = alphabeticLanguage({
  id: 'russian', name: 'Russian', nativeName: 'Русский', locale: 'ru',
  script: 'Cyrl',
  fonts: [FONTS.notoSans, FONTS.andika, FONTS.notoSerif],
  metrics: { extentSample: 'ЁЙДЦЩдцщруфбА́', bodyTop: 'мнох', ascTop: 'б', descBottom: 'руф' },
  marks: { label: 'Stress marks', note: 'Removes stress accents typed on vowels (молоко́). Ё and й are letters and always stay.' },
  stripMarks: stripCombining(/[\u0300\u0301]/gu),
  transliteration: {
    name: 'Learner romanisation (BGN/PCGN style)',
    note: 'Letter by letter: ж zh, х kh, ц ts, щ shch, я ya, ь ʹ, ъ ʺ. It shows spelling, not reduced vowels, so молоко is moloko although it is said malako.',
    capability: 'Optional letter-by-letter romanisation (turn on in Settings). Stress marks carry over. It is a spelling key, not a pronunciation guide.',
    romanize: romanizeRussian,
  },
  notes: [
    "Printed letterforms are used. Russian schools teach a joined cursive whose letters look different (т, д, и); no openly licensed cursive font is bundled.",
    "Stress is not normally written. Learner texts mark it with an accent (вода́), which can be hidden in Settings.",
    "Ё is often printed as е in everyday text.",
  ],
  strokeOrder: authoredStrokeOrder('the 33 printed capital and small letters (school cursive differs)'),
  library: russianLibrary,
});
