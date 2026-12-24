// Hanzi → Hanyu Pinyin with tone marks, using the pinyin-pro dictionary (MIT, bundled, nothing is sent anywhere).
// Characters with several readings (行 háng / xíng) are read by the word they are in. Tones are the dictionary
// ones: 不 and 一 keep bù and yī, as textbooks print them, and the tone changes of speech are not written.
import { customPinyin, pinyin } from 'pinyin-pro';
import { isLetterish } from '../engine/text';

/**
 * Everyday words whose last syllable is neutral (toneless), as learner textbooks print them. pinyin-pro gives
 * the full tones (péngyǒu), so these are set here, in Simplified and, where it differs, Traditional. The last
 * row corrects a few readings.
 */
const NEUTRAL = `谢谢/謝謝 xiè xie,朋友 péng you,学生/學生 xué sheng,先生 xiān sheng,太太 tài tai,早上 zǎo shang,晚上 wǎn shang,
对不起/對不起 duì bu qǐ,客气/客氣 kè qi,关系/關係 guān xi,名字 míng zi,东西/東西 dōng xi,时候/時候 shí hou,地方 dì fang,消息 xiāo xi,
告诉/告訴 gào su,窗户/窗戶 chuāng hu,故事 gù shi,意思 yì si,麻烦/麻煩 má fan,明白 míng bai,舒服 shū fu,葡萄 pú tao,眼睛 yǎn jing,
多少 duō shao,月亮 yuè liang,事情 shì qing,热闹/熱鬧 rè nao,清楚 qīng chu,商量 shāng liang,打听/打聽 dǎ ting,护士/護士 hù shi,
妻子 qī zi,点心/點心 diǎn xin,厉害/厲害 lì hai,困难/困難 kùn nan,包子 bāo zi,饺子/餃子 jiǎo zi,生意 shēng yi,骆驼/駱駝 luò tuo,
差不多 chà bu duō,看看 kàn kan,试试/試試 shì shi,
车/車 chē,长得/長得 zhǎng de,教书/教書 jiāo shū,还书/還書 huán shū,还钱/還錢 huán qián,教中文 jiāo zhōng wén,教汉语/教漢語 jiāo hàn yǔ,教英语/教英語 jiāo yīng yǔ`;
const FIXED: Record<string, string> = Object.fromEntries(NEUTRAL.split(',').flatMap((e) => {
  const [, forms, reading] = /^\s*(\S+) (.+)$/u.exec(e)!;
  return forms.split('/').map((f) => [f, reading]);
}));
customPinyin(FIXED);

const HAN = /\p{Script=Han}/u;
const PUNCT: Record<string, string> = { '。': '.', '，': ',', '、': ',', '？': '?', '！': '!', '：': ':', '；': ';', '（': '(', '）': ')', '“': '"', '”': '"', '《': '"', '》': '"' };
/** Words in which a final 儿 is its own syllable (child), not the -r of Beijing speech. */
const FULL_ER = /[女婴幼孤胎少健宠育男小生]儿$/u;
const segmenter = new Intl.Segmenter('zh', { granularity: 'word' });
/** ICU keeps some phrases whole (我是, 走了, 不客气) that pinyin writes as separate words. */
const SPLITS = [
  /^([我你您他她它])(?!们|們|人$)(.+)$/u, /^(.{2,})([我你您他她它])$/u, // 我|是, 谢谢|你
  /^([不没沒])(..+)$/u, /^(不)(是)$/u, /^(.*)(很)(.*)$/u, // 不|客气, 很|好
  /^(.*[^为為除罢罷])(了)$/u, /^(.*[^觉覺记記值懂显顯获獲取使晓曉舍捨难難免省])(得)$/u, // 走|了, 跑|得
  /^([一二两兩三四五六七八九十几幾])([个個本杯张張只隻条條件位次天年块塊口])(.*)$/u, // 一|本|书
];
function split(word: string): string[] {
  if (/^(不得不|不好意思|一条龙|长得|長得)$/u.test(word)) return [word];
  if ([...word].length < 2) return [word];
  for (const re of SPLITS) { const m = re.exec(word); if (m) return m.slice(1).filter(Boolean).flatMap(split); }
  return [word];
}

/** Text cut into words, spaces and punctuation. */
const segmentsOf = (text: string) => Array.from(segmenter.segment(text), (s) => s.segment).flatMap(split)
  // 三|个人 is three people (sān gè rén), not 个人, individual.
  .flatMap((s, i, all) => (/^[个個]人$/u.test(s) && /[一二两兩三四五六七八九十几幾\d]$/u.test(all[i - 1] ?? '') ? [...s] : [s]));

/** The words of a text, divided the same way as the pinyin above them. */
export const hanziWords = (text: string) => segmentsOf(text).filter(isLetterish);

/** A typed reading that is already pinyin: Latin letters with at least one tone mark. */
export const isPinyin = (t: string) => /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/iu.test(t) && /^[a-zü\u0300\u0301\u0304\u0308\u030c\s'’.,?!-]+$/iu.test(t.normalize('NFD'));

/** Pinyin written word by word (wǒ xuéxí zhōngwén), or null when the text has no Chinese characters. */
export function romanizeHanzi(text: string): string | null {
  if (!HAN.test(text)) return null;
  // One entry per character, in order, so words found by the segmenter can be joined up again.
  const read = pinyin(text, { type: 'all', toneSandhi: false });
  let at = 0, out = '';
  const gap = () => { if (out && !/[\s("]$/.test(out)) out += ' '; };
  let open = false; // inside a quotation
  const segments = segmentsOf(text);
  let before = '';
  for (const segment of segments) {
    const prev = before;
    before = segment;
    const chars = [...segment];
    const cells = chars.map(() => read[at++]);
    if (!HAN.test(segment)) {
      const mapped = chars.map((c) => PUNCT[c] ?? c).join('');
      if (/^[“《（(]$/u.test(segment)) { gap(); out += mapped; open = true; continue; }
      if (/^[\p{L}\p{N}]/u.test(segment)) gap();
      else if (/^\s+$/u.test(segment)) { gap(); continue; }
      else out = out.trimEnd();
      out += mapped;
      if (/^[”》）)]$/u.test(segment)) open = false;
      continue;
    }
    // 一点 + 儿: the -r belongs to the word before it. A lone 了 is the particle.
    if (segment === '儿' && /\p{L}$/u.test(out)) { out += 'r'; continue; }
    if (segment === '了') cells[0] = { ...cells[0], pinyin: 'le' };
    // 得 is the particle de after a verb (跑得快), and děi, must, after a person or another 得 (我得走).
    if (segment === '得') cells[0] = { ...cells[0], pinyin: /([我你您他她它们們]|得)$/u.test(prev) ? 'děi' : 'de' };
    const fixed = FIXED[segment]?.split(' ');
    // A new word: a space before it, unless a quotation has just opened.
    if (!(open && /["(]$/.test(out))) { if (out && !/\s$/.test(out)) out += ' '; }
    let word = '';
    chars.forEach((c, i) => {
      let p = fixed?.[i] ?? (cells[i]?.isZh ? cells[i].pinyin : c);
      if (c === '儿' && i > 0 && i === chars.length - 1 && !FULL_ER.test(segment)) p = 'r';
      // Pinyin puts an apostrophe before a syllable that starts with a vowel inside a word: Xī'ān.
      else if (word && /^[aeo]/.test(p.normalize('NFD'))) p = `'${p}`;
      word += p;
    });
    out += word;
  }
  return out.trim();
}
