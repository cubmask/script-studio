// Practical romanisation of Amharic fidel, following Amharic pronunciation:
// homophonous series (ሀ ሐ ኀ → h; ሰ ሠ → s; አ ዐ → glottal; ጸ ፀ → ts') share one value.
// Vowel orders: 1 ä (a after laryngeals), 2 u, 3 i, 4 a, 5 e, 6 ə (often silent), 7 o. Gemination is not written
// in the script, so it cannot be shown.
const SERIES: Record<string, string> = {
  'ሀ': 'h', 'ለ': 'l', 'ሐ': 'h', 'መ': 'm', 'ሠ': 's', 'ረ': 'r', 'ሰ': 's', 'ሸ': 'sh', 'ቀ': "q", 'በ': 'b', 'ቨ': 'v',
  'ተ': 't', 'ቸ': 'ch', 'ኀ': 'h', 'ነ': 'n', 'ኘ': 'ny', 'አ': '', 'ከ': 'k', 'ኸ': 'h', 'ወ': 'w', 'ዐ': '', 'ዘ': 'z',
  'ዠ': 'zh', 'የ': 'y', 'ደ': 'd', 'ጀ': 'j', 'ገ': 'g', 'ጠ': "t'", 'ጨ': "ch'", 'ጰ': "p'", 'ጸ': "ts'", 'ፀ': "ts'",
  'ፈ': 'f', 'ፐ': 'p',
};
export const AMHARIC_SERIES = Object.keys(SERIES);
const VOWELS = ['ä', 'u', 'i', 'a', 'e', 'ə', 'o'];
const LABIAL: Record<string, string> = { 'ቋ': "qwa", 'ኳ': 'kwa', 'ጓ': 'gwa' };
const BASE_INDEX = new Map<number, string>();
for (const b of AMHARIC_SERIES) BASE_INDEX.set(b.codePointAt(0)!, b);

const LARYNGEAL = new Set(['ሀ', 'ሐ', 'ኀ', 'አ', 'ዐ']);

export function fidelInfo(ch: string): { consonant: string; order: number; base: string } | null {
  const cp = ch.codePointAt(0)!;
  for (let o = 0; o < 8; o++) {
    const base = BASE_INDEX.get(cp - o);
    if (base !== undefined) return { consonant: SERIES[base], order: o + 1, base };
  }
  return null;
}

export function romanizeFidel(ch: string): string | null {
  if (LABIAL[ch]) return LABIAL[ch];
  const info = fidelInfo(ch);
  if (!info) return null;
  if (info.order === 8) return `${info.consonant}wa`;
  // After laryngeals (ሀ ሐ ኀ አ ዐ series) the 1st-order vowel is pronounced a in Amharic.
  if (info.order === 1 && LARYNGEAL.has(info.base)) return info.consonant + 'a';
  return info.consonant + VOWELS[info.order - 1];
}

/** Romanises Amharic text fidel by fidel; a word-final 6th-order vowel is dropped (ሰላም → sälam). */
export function romanizeAmharic(text: string): string {
  return text.split(/(\s+|[፡።፣፤፥፦፧፨?!.,])/u).map((w) => {
    const chars = [...w];
    if (!chars.some((c) => romanizeFidel(c) !== null)) return w === '።' ? '.' : w === '፣' ? ',' : w === '፡' ? ' ' : w;
    return chars.map((c, i) => {
      const r = romanizeFidel(c);
      if (r === null) return c;
      return i === chars.length - 1 && fidelInfo(c)?.order === 6 ? r.slice(0, -1) : r;
    }).join('');
  }).join('');
}
