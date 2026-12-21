import type { LanguageAdapter } from './types';
import { thaiLibrary } from '../library/thai';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc, authoredStrokeOrder } from './common';
import { graphemes, wordSegments } from '../engine/text';

export const thai: LanguageAdapter = {
  id: 'thai', name: 'Thai', nativeName: 'ภาษาไทย', direction: 'ltr', script: 'Thai', locale: 'th', joining: false,
  fonts: [
    { id: 'looped', label: 'Noto Sans Thai Looped (school style)', file: 'NotoSansThaiLooped.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://github.com/notofonts/thai' },
    { id: 'sarabun', label: 'Sarabun (official document style)', file: 'Sarabun-Regular.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/cadsondemak/Sarabun' },
  ],
  recommendedGuide: { character: 'thai-zones', word: 'thai-zones', text: 'thai-zones' },
  guides: ['thai-zones', 'baseline', 'ruled', 'square', 'cross', 'blank'],
  // Tallest stack: consonant with ascender + above vowel + tone mark; lowest: ฎ ฏ and below vowels.
  metrics: { extentSample: 'ปั้ฟิ์ฝื่ญฐฎฏุู', bodyTop: 'อนม', ascTop: 'ป', descBottom: 'ฎ' },
  normalize: nfc,
  digits: '๐๑๒๓๔๕๖๗๘๙',
  characters: (t) => letterGraphemes(t, 'th'),
  words: (t) => wordSegments(t, 'th'),
  cells: (u) => graphemes(u, 'th'),
  capabilities: { strokeOrder: authoredStrokeOrder('the 44 consonants, vowel signs and tone marks, starting at the loop (head) as Thai schools teach'), transliteration: { supported: false, note: 'No automatic romanisation: Thai spelling hides vowels and tones that need a dictionary. Library words carry RTGS-style readings; type your own after a "|".' }, audio: DEVICE_SPEECH },
  notes: [
    'Above and below vowels and tone marks stay attached to their consonant; rows are sized from the tallest stacks so marks are never clipped.',
    'Words in running text are found with the ICU Thai dictionary. List one word per line to control the split yourself.',
    'Tone marks are spelling, not spoken tone: the spoken tone also depends on consonant class and syllable type. The library groups consonants by class; automatic tone calculation is not offered because Thai syllable boundaries and hidden vowels cannot be read reliably from spelling.',
  ],
  defaults: { rowHeightMm: 20 },
  library: thaiLibrary,
  samples: {
    character: 'ก ข ฃ ค ฅ ฆ ง จ ฉ ช ซ ฌ ญ ฎ ฏ ฐ ฑ ฒ ณ ด ต ถ ท ธ น บ ป ผ ฝ พ ฟ ภ ม ย ร ล ว ศ ษ ส ห ฬ อ ฮ',
    word: 'สวัสดี | sawatdi | hello\nขอบคุณ | khop khun | thank you\nน้ำ | nam | water\nภาษาไทย | phasa thai | Thai language\nไม่เป็นไร | mai pen rai | never mind',
    text: 'สวัสดีครับ ผมเรียนภาษาไทย\nไม่เป็นไร ขอบคุณมาก',
  },
};
