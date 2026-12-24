import type { LanguageAdapter } from './types';
import { mandarinLibrary } from '../library/mandarin';
import { FONT_LICENSE, DEVICE_SPEECH, letterGraphemes, nfc } from './common';
import { graphemes } from '../engine/text';
import { hanziWords, isPinyin, romanizeHanzi } from '../translit/pinyin';

export const mandarin: LanguageAdapter = {
  id: 'mandarin', name: 'Mandarin Chinese', nativeName: '中文', direction: 'ltr', script: 'Hans', locale: 'zh-CN', joining: false, emBox: true,
  strokeSet: { id: 'zh', name: 'Make Me a Hanzi' },
  fonts: [
    { id: 'wenkai', label: 'LXGW WenKai GB (handwriting / kǎishū style)', file: 'LXGWWenKaiGBLite-Regular.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://github.com/lxgw/LxgwWenKaiGB-Lite' },
    { id: 'notosanssc', label: 'Noto Sans SC (print / hēitǐ)', file: 'NotoSansSC-Regular.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/noto-cjk' },
  ],
  // Tián zì gé (cross) is the standard beginner grid; mǐ zì gé (diagonal) and jiǔ gōng gé (nine) are also offered.
  recommendedGuide: { character: 'cross', word: 'cross', text: 'square' },
  guides: ['cross', 'diagonal', 'nine', 'square', 'baseline', 'ruled', 'blank'],
  metrics: { extentSample: '永国我鬱', bodyTop: '国' },
  normalize: nfc,
  transliteration: {
    name: 'Hanyu Pinyin',
    note: 'Pinyin with tone marks, written word by word. Characters with several readings are read by the word they are in, so check names and rare words; pinyin you type yourself is always used instead.',
    // Typed pinyin wins over the dictionary's.
    romanize: (u) => [u.reading, u.translit].find((r) => r && isPinyin(r)) ?? romanizeHanzi(u.text),
  },
  characters: (t) => letterGraphemes(t, 'zh'),
  words: hanziWords,
  cells: (u) => graphemes(u, 'zh'),
  capabilities: {
    strokeOrder: { supported: true, note: 'Stroke order for 9,574 Simplified and Traditional characters comes from Make Me a Hanzi (Arphic Public License), and is separate from the Japanese data because some characters are written differently. It mostly follows mainland China; Taiwan teaches a different order for a few characters. Characters it does not cover get no strip.' },
    transliteration: { supported: true, note: 'Hanyu Pinyin with tone marks (turn on in Settings), from a dictionary bundled with the app. It chooses between readings by the surrounding word and can be wrong for names and rare words.' },
    audio: DEVICE_SPEECH,
  },
  notes: [
    'The learning sets use Simplified characters. Traditional characters you type also print, and have pinyin and stroke order, in the mainland letterforms of these fonts.',
    'In Characters mode each character is read on its own, so one with several readings gets its most common one. Add the right one after a "|" to change it.',
    'Pinyin shows dictionary tones: 你好 is nǐ hǎo and 不是 is bú shì in speech but bù shì here. The tone changes of speech are not written.',
    'The cross grid is tián zì gé (田字格), the diagonal one mǐ zì gé (米字格) and the nine-part one jiǔ gōng gé (九宫格).',
  ],
  defaults: { cellMm: 16 },
  library: mandarinLibrary,
  samples: {
    character: '人 口 日 月 山 水 火 木 大 小',
    word: '你好 | nǐ hǎo | hello\n谢谢 | xièxie | thank you\n中国 | Zhōngguó | China\n学生 | xuésheng | student\n朋友 | péngyou | friend',
    text: '我在学习中文。',
  },
};
