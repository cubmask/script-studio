import type { LanguageAdapter } from './types';
import { koreanLibrary } from '../library/korean';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc, spaceWords, authoredStrokeOrder } from './common';
import { graphemes } from '../engine/text';
import { JAMO_NAMES, romanizeKorean } from '../translit/korean';

export const korean: LanguageAdapter = {
  id: 'korean', name: 'Korean', nativeName: '한국어', direction: 'ltr', script: 'Hang', locale: 'ko', joining: false, emBox: true,
  fonts: [
    { id: 'gothic', label: 'Nanum Gothic (sans)', file: 'NanumGothic-Regular.ttf', style: 'print', license: FONT_LICENSE, source: 'https://hangeul.naver.com/font' },
    { id: 'myeongjo', label: 'Nanum Myeongjo (serif)', file: 'NanumMyeongjo-Regular.ttf', style: 'serif', license: FONT_LICENSE, source: 'https://hangeul.naver.com/font' },
  ],
  recommendedGuide: { character: 'syllable-block', word: 'syllable-block', text: 'syllable-block' },
  guides: ['syllable-block', 'square', 'cross', 'genko', 'baseline', 'ruled', 'blank'],
  metrics: { extentSample: '똠뺐궯ㅙ읽', bodyTop: '가' },
  normalize: nfc,
  transliteration: {
    name: 'Revised Romanization',
    note: 'Applies liaison, nasalisation, ㄹ assimilation and ㅎ rules; tensification (not marked in RR), n-insertion and word-specific exceptions are not handled. Standalone jamo show their letter value (ㄱ g/k).',
    romanize: (u) => (u.text.length === 1 && JAMO_NAMES[u.text] ? JAMO_NAMES[u.text] : /[가-힣]/u.test(u.text) ? romanizeKorean(u.text) : null),
  }, // composes conjoining jamo (U+1100…) into syllable blocks; standalone ㄱ (U+3131…) stays a learning jamo
  characters: (t) => letterGraphemes(t, 'ko'),
  words: spaceWords,
  cells: (u) => graphemes(u, 'ko'),
  capabilities: { strokeOrder: authoredStrokeOrder('every Hangul syllable, built from its jamo in standard order (top to bottom, left to right)'), transliteration: { supported: true, note: 'Automatic Revised Romanization (turn on in Settings), with the main sound-change rules.' }, audio: DEVICE_SPEECH },
  notes: [
    'One syllable block per square, as in 원고지 manuscript paper. Standalone jamo (ㄱ, ㅏ) print as learning letters.',
    'Hangul is read directly; Revised Romanization is optional and off by default. The library has jamo sets, 가–하 combination rows and batchim drills.',
  ],
  defaults: { cellMm: 16 },
  library: koreanLibrary,
  samples: {
    character: 'ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ',
    word: '안녕하세요 | annyeonghaseyo | hello\n감사합니다 | gamsahamnida | thank you\n한국어 | hangugeo | Korean language\n학교 | hakgyo | school\n읽다 | ikda | to read',
    text: '안녕하세요. 저는 한국어를 공부해요.',
  },
};
