import type { LanguageAdapter } from './types';
import { hindiLibrary } from '../library/hindi';
import { FONT_LICENSE, DEVICE_SPEECH, nfc, spaceWords, authoredStrokeOrder } from './common';
import { isLetterish } from '../engine/text';
import { brahmicClusters } from './indic';
import { romanizeDevanagari } from '../translit/indic';

const clusters = (t: string) => brahmicClusters(t, 'hi', '्');

export const hindi: LanguageAdapter = {
  id: 'hindi', name: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr', script: 'Deva', locale: 'hi', joining: false,
  fonts: [
    { id: 'noto-deva', label: 'Noto Sans Devanagari (print)', file: 'NotoSansDevanagari.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/devanagari' },
    { id: 'tiro-hindi', label: 'Tiro Devanagari Hindi (book)', file: 'TiroDevanagariHindi-Regular.ttf', style: 'serif', license: FONT_LICENSE, source: 'https://github.com/TiroTypeworks/Indigo' },
  ],
  recommendedGuide: { character: 'headline', word: 'headline', text: 'headline' },
  guides: ['headline', 'four-line', 'baseline', 'ruled', 'square', 'blank'],
  // Highest: ि/ै/ँ above the head line plus reph; lowest: subscript ु ू ृ and conjuncts with र.
  metrics: { extentSample: 'कैंर्कीं क्रू कृ हु ङ्ग ष्ट्र', bodyTop: 'कमल', ascTop: 'कैं', descBottom: 'कू' },
  digits: '०१२३४५६७८९',
  normalize: nfc,
  transliteration: {
    name: 'IAST letter-by-letter (ISO 15919 nukta letters)',
    note: 'Letter by letter: every consonant keeps its inherent "a" unless a vowel sign or virama follows, so कमल gives kamala although it is said kamal. ऋ is r̥ and ड़ is ṛ. It is a spelling key, not a pronunciation guide.',
    romanize: (u) => (/[ऀ-ॿ]/u.test(u.text) ? romanizeDevanagari(u.text) : null),
  },
  characters: (t) => clusters(t).filter(isLetterish),
  words: spaceWords,
  cells: clusters,
  capabilities: { strokeOrder: authoredStrokeOrder('the vowels, consonants and vowel signs: the body first, then the vertical bar, then the headline'), transliteration: { supported: true, note: 'Optional letter-by-letter IAST transliteration (turn on in Settings). It shows every inherent "a", so it is not a pronunciation guide; library words carry learner readings instead.' }, audio: DEVICE_SPEECH },
  notes: [
    'Shaped with the Hindi language system: conjuncts (क्ष, त्र, ज्ञ), half forms, reph and vowel signs that sit before the consonant (कि) come from the font, never from character order.',
    'The head-line guide marks the shirorekha that letters hang from, with dotted lines for the zones above and below it.',
    'A conjunct such as क्ष or स्त stays in one cell on square grids.',
    'Nukta letters (क़ ज़ फ़ ड़) are typed as a letter plus the nukta sign; both spellings print the same.',
  ],
  defaults: { rowHeightMm: 20 },
  library: hindiLibrary,
  samples: {
    character: 'अ आ इ ई उ ऊ ए ऐ ओ औ क ख ग घ च छ ज झ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह',
    word: 'नमस्ते | namaste | hello\nधन्यवाद | dhanyavād | thank you\nपानी | pānī | water\nघर | ghar | house\nकिताब | kitāb | book',
    text: 'मैं हिंदी सीख रहा हूँ।\nयह किताब है।',
  },
};
