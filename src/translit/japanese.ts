// Kana → modified Hepburn. Only kana are romanised; kanji need a reading, which must come
// from the user (or a library entry). Long vowels: ー becomes a macron; vowel pairs written
// in kana (おう, えい) stay as spelled, because whether they are long depends on the word.
const BASE: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', ゐ: 'i', ゑ: 'e', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ゎ: 'wa',
};
const YOON: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
// Extended katakana combinations (ティ, ファ, ウィ …)
const EXT: Record<string, string> = {
  てぃ: 'ti', でぃ: 'di', とぅ: 'tu', どぅ: 'du', ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', うぃ: 'wi', うぇ: 'we', うぉ: 'wo',
  しぇ: 'she', じぇ: 'je', ちぇ: 'che', つぁ: 'tsa', つぃ: 'tsi', つぇ: 'tse', つぉ: 'tso', ゔぁ: 'va', ゔぃ: 'vi', ゔぇ: 've', ゔぉ: 'vo',
};
/** Whole-word exceptions where は/へ are particles fused into set phrases. */
const PHRASES: Record<string, string> = { こんにちは: 'konnichiwa', こんばんは: 'konbanwa' };
const MACRON: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

const toHiragana = (t: string) => t.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

export const isKana = (t: string) => /^[ぁ-ゖァ-ヺー\s・。、！？!?]+$/u.test(t);

export function romanizeKana(text: string): string | null {
  if (!isKana(text)) return null;
  const h = toHiragana(text.normalize('NFC'));
  if (PHRASES[h]) return PHRASES[h];
  const chars = [...h];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i], n = chars[i + 1];
    if (c === 'っ') { // sokuon: double the next consonant
      const nxt = romanizeKana(chars.slice(i + 1, i + 3).join(''))?.replace(/^[^a-z]*/, '') ?? '';
      out += nxt.startsWith('ch') ? 't' : nxt[0] && !'aiueo'.includes(nxt[0]) ? nxt[0] : '';
      continue;
    }
    if (c === 'ー') { const v = out.slice(-1); out = MACRON[v] ? out.slice(0, -1) + MACRON[v] : out + '-'; continue; }
    if (n && EXT[c + n]) { out += EXT[c + n]; i++; continue; }
    if (n && YOON[n] && BASE[c] && /i$/.test(BASE[c]) && c !== 'い') {
      const stem = BASE[c].slice(0, -1);
      out += (/(sh|ch|j)$/.test(stem) ? stem : stem + 'y') + YOON[n];
      i++; continue;
    }
    if (c === 'ん') { out += n && (/[あいうえおやゆよ]/.test(n)) ? "n'" : 'n'; continue; }
    if (BASE[c] !== undefined) { out += BASE[c]; continue; }
    out += c === '。' ? '.' : c === '、' ? ',' : c === '・' ? ' ' : c;
  }
  return out;
}
