// Letter-by-letter transliteration for Devanagari (Hindi) and Gurmukhi (Punjabi).
//
// The scheme is IAST-based, with the ISO 15919 letters for nukta consonants (क़ q, ख़ k͟h, ग़ ġ,
// ज़ z, ड़ ṛ, ढ़ ṛh, फ़ f) and r̥ for the vowel ऋ, so the two never collide. It is a transliteration,
// not a pronunciation guide: every consonant without a vowel sign or virama gets its inherent "a",
// even where Hindi or Punjabi speech drops it (कमल → kamala, spoken kamal). Nothing here guesses
// at schwa deletion, tone (Punjabi) or regional pronunciation.

interface Table {
  consonants: Record<string, string>;
  /** Consonant + nukta → value. Keys are the base consonant (NFC decomposes the precomposed forms). */
  nukta: Record<string, string>;
  vowels: Record<string, string>;
  matras: Record<string, string>;
  /** Signs that follow a syllable: anusvara, candrabindu, visarga, tippi, bindi. */
  after: Record<string, string>;
  virama: string;
  nuktaSign: string;
  /** Gurmukhi addak: doubles the next consonant. */
  gemination?: string;
  /** Gurmukhi vowel carriers (ੳ ਅ ੲ): silent before a vowel sign, otherwise their own vowel. */
  carriers?: Record<string, string>;
  digits: string;
  punctuation: Record<string, string>;
}

export const DEVANAGARI: Table = {
  consonants: {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ṅ', 'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'ñ',
    'ट': 'ṭ', 'ठ': 'ṭh', 'ड': 'ḍ', 'ढ': 'ḍh', 'ण': 'ṇ', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'ḷ', 'व': 'v',
    'श': 'ś', 'ष': 'ṣ', 'स': 's', 'ह': 'h',
  },
  nukta: { 'क': 'q', 'ख': 'k͟h', 'ग': 'ġ', 'ज': 'z', 'ड': 'ṛ', 'ढ': 'ṛh', 'फ': 'f', 'य': 'ẏ', 'न': 'ṉ', 'र': 'ṟ', 'ळ': 'ḻ' },
  vowels: {
    'अ': 'a', 'आ': 'ā', 'इ': 'i', 'ई': 'ī', 'उ': 'u', 'ऊ': 'ū', 'ऋ': 'r̥', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
    'ऑ': 'ô', 'ऍ': 'ê',
  },
  matras: {
    'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū', 'ृ': 'r̥', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'ô', 'ॅ': 'ê',
  },
  after: { 'ं': 'ṃ', 'ँ': 'm̐', 'ः': 'ḥ' },
  virama: '्',
  nuktaSign: '़',
  digits: '०१२३४५६७८९',
  punctuation: { '।': '.', '॥': '.', 'ऽ': '’' },
};

export const GURMUKHI: Table = {
  consonants: {
    'ਸ': 's', 'ਹ': 'h', 'ਕ': 'k', 'ਖ': 'kh', 'ਗ': 'g', 'ਘ': 'gh', 'ਙ': 'ṅ', 'ਚ': 'c', 'ਛ': 'ch', 'ਜ': 'j', 'ਝ': 'jh', 'ਞ': 'ñ',
    'ਟ': 'ṭ', 'ਠ': 'ṭh', 'ਡ': 'ḍ', 'ਢ': 'ḍh', 'ਣ': 'ṇ', 'ਤ': 't', 'ਥ': 'th', 'ਦ': 'd', 'ਧ': 'dh', 'ਨ': 'n',
    'ਪ': 'p', 'ਫ': 'ph', 'ਬ': 'b', 'ਭ': 'bh', 'ਮ': 'm', 'ਯ': 'y', 'ਰ': 'r', 'ਲ': 'l', 'ਵ': 'v', 'ੜ': 'ṛ',
  },
  nukta: { 'ਸ': 'ś', 'ਖ': 'k͟h', 'ਗ': 'ġ', 'ਜ': 'z', 'ਫ': 'f', 'ਲ': 'ḷ' },
  vowels: { 'ਆ': 'ā', 'ਇ': 'i', 'ਈ': 'ī', 'ਉ': 'u', 'ਊ': 'ū', 'ਏ': 'e', 'ਐ': 'ai', 'ਓ': 'o', 'ਔ': 'au' },
  carriers: { 'ੳ': 'u', 'ਅ': 'a', 'ੲ': 'i' },
  matras: { 'ਾ': 'ā', 'ਿ': 'i', 'ੀ': 'ī', 'ੁ': 'u', 'ੂ': 'ū', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au' },
  after: { 'ਂ': 'ṃ', 'ੰ': 'ṃ', 'ਃ': 'ḥ' },
  virama: '੍',
  nuktaSign: '਼',
  gemination: 'ੱ',
  digits: '੦੧੨੩੪੫੬੭੮੯',
  punctuation: { '।': '.', '॥': '.' },
};

/** First Latin letter of a consonant's value, used for gemination (ੱਖ → kkh). */
const firstLetter = (v: string) => (v.normalize('NFD').match(/^\p{L}\p{M}*/u)?.[0] ?? v).normalize('NFC');

export function transliterate(text: string, t: Table): string {
  // NFD splits precomposed nukta letters (क़ → क + ़, ਸ਼ → ਸ + ਼); independent vowels have no decomposition.
  const cps = Array.from(text.normalize('NFD'));
  let out = '';
  let geminate = false;
  for (let i = 0; i < cps.length; i++) {
    const c = cps[i];
    const next = () => cps[i + 1];
    if (t.consonants[c] !== undefined) {
      let v = t.consonants[c];
      if (next() === t.nuktaSign) { v = t.nukta[c] ?? v; i++; }
      if (geminate) { out += firstLetter(v); geminate = false; }
      out += v;
      const n = next();
      if (n === t.virama) { i++; continue; }
      if (n !== undefined && t.matras[n] !== undefined) { out += t.matras[n]; i++; continue; }
      out += 'a';
      continue;
    }
    if (t.carriers?.[c] !== undefined) {
      const n = next();
      if (n !== undefined && t.matras[n] !== undefined) { out += t.matras[n]; i++; } else out += t.carriers[c];
      continue;
    }
    if (t.vowels[c] !== undefined) { out += t.vowels[c]; continue; }
    if (t.after[c] !== undefined) { out += t.after[c]; continue; }
    if (c === t.gemination) { geminate = true; continue; }
    if (t.matras[c] !== undefined) { out += t.matras[c]; continue; } // stray vowel sign (e.g. drilled on its own)
    if (c === t.virama || c === t.nuktaSign) continue;
    const d = t.digits.indexOf(c);
    if (d >= 0) { out += String(d); continue; }
    if (t.punctuation[c] !== undefined) { out += t.punctuation[c]; continue; }
    if (/\p{M}/u.test(c)) continue; // other marks (udaat, yakash) carry no letter value here
    out += c;
  }
  return out.normalize('NFC');
}

export const romanizeDevanagari = (s: string) => transliterate(s, DEVANAGARI);
export const romanizeGurmukhi = (s: string) => transliterate(s, GURMUKHI);
