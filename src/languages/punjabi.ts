import type { LanguageAdapter } from './types';
import { punjabiLibrary } from '../library/punjabi';
import { FONT_LICENSE, DEVICE_SPEECH, nfc, spaceWords, authoredStrokeOrder } from './common';
import { isLetterish } from '../engine/text';
import { brahmicClusters } from './indic';
import { romanizeGurmukhi } from '../translit/indic';

const clusters = (t: string) => brahmicClusters(t, 'pa', '੍');

export const punjabi: LanguageAdapter = {
  id: 'punjabi', name: 'Punjabi (Gurmukhi)', nativeName: 'ਪੰਜਾਬੀ', direction: 'ltr', script: 'Guru', locale: 'pa', joining: false,
  fonts: [
    { id: 'noto-guru', label: 'Noto Sans Gurmukhi (print)', file: 'NotoSansGurmukhi.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/gurmukhi' },
    { id: 'mukta-mahee', label: 'Mukta Mahee (rounded textbook)', file: 'MuktaMahee-Regular.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://github.com/EkType/Mukta' },
  ],
  recommendedGuide: { character: 'headline', word: 'headline', text: 'headline' },
  guides: ['headline', 'four-line', 'baseline', 'ruled', 'square', 'blank'],
  metrics: { extentSample: 'ਕੈਂ ਕੌਂ ਖਿੱ ਕੂ ਸ੍ਰੀ ਪੜ੍ਹ ਕ੍ਰਿ', bodyTop: 'ਕਮਲ', ascTop: 'ਕੈਂ', descBottom: 'ਕੂ' },
  digits: '੦੧੨੩੪੫੬੭੮੯',
  normalize: nfc,
  transliteration: {
    name: 'IAST letter-by-letter (ISO 15919 nukta letters)',
    note: 'Letter by letter: every consonant keeps its inherent "a" unless a vowel sign or virama follows (ਘਰ gives ghara, said ghar). Addak doubles the next consonant (ਇੱਕ ikka); tippi and bindi are ṃ. Punjabi tone is not shown. It is a spelling key, not a pronunciation guide.',
    romanize: (u) => (/[਀-੿]/u.test(u.text) ? romanizeGurmukhi(u.text) : null),
  },
  characters: (t) => clusters(t).filter(isLetterish),
  words: spaceWords,
  cells: clusters,
  capabilities: { strokeOrder: authoredStrokeOrder('the 35 letters and vowel signs: the body first, then the bar, then the headline'), transliteration: { supported: true, note: 'Optional letter-by-letter IAST transliteration (turn on in Settings). It does not show tone or dropped vowels, so it is not a pronunciation guide; library words carry learner readings instead.' }, audio: DEVICE_SPEECH },
  notes: [
    'Gurmukhi is the default Punjabi script here. Shahmukhi (Perso-Arabic, used in Pakistan) is a separate language entry with Nastaliq fonts.',
    'Subjoined (pairin) letters such as the ਰ in ਸ੍ਰੀ or the ਹ in ਪੜ੍ਹ stay in the same cell as the letter above them.',
    'Tone in Punjabi comes from ਘ ਝ ਢ ਧ ਭ and ਹ in context; it is not written, so no transliteration or reading here marks it.',
  ],
  defaults: { rowHeightMm: 20 },
  library: punjabiLibrary,
  samples: {
    character: 'ੳ ਅ ੲ ਸ ਹ ਕ ਖ ਗ ਘ ਙ ਚ ਛ ਜ ਝ ਞ ਟ ਠ ਡ ਢ ਣ ਤ ਥ ਦ ਧ ਨ ਪ ਫ ਬ ਭ ਮ ਯ ਰ ਲ ਵ ੜ',
    word: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ | sat srī akāl | hello\nਧੰਨਵਾਦ | dhannvād | thank you\nਪਾਣੀ | pāṇī | water\nਘਰ | ghar | house\nਕਿਤਾਬ | kitāb | book',
    text: 'ਮੈਂ ਪੰਜਾਬੀ ਸਿੱਖ ਰਿਹਾ ਹਾਂ।\nਇਹ ਕਿਤਾਬ ਹੈ।',
  },
};
