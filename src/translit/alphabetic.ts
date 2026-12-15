// Letter-by-letter romanisation for Russian (Cyrillic) and Greek.
//
// Both are spelling keys for learners, not pronunciation guides. Russian follows a simplified
// BGN/PCGN-style table (zh, kh, ts, ch, sh, shch, ya, yu, yo) and does not show vowel reduction or
// devoicing. Greek follows ELOT 743 / ISO 843 type 2 (the scheme on Greek road signs and passports),
// including ου → ou, γγ/γκ/γξ/γχ → ng/gk/nx/nch and αυ/ευ/ηυ → av/ev/iv or af/ef/if.
// Stress marks typed as combining acutes (Russian) or tonos (Greek) carry over as acutes.

const ACUTE = '́';

/** Applies the original letter's case to its romanisation: Щ → Shch, ЩИ → SHCHI. */
function withCase(src: string, out: string, nextIsUpper: boolean): string {
  if (!out || src === src.toLowerCase()) return out;
  return nextIsUpper ? out.toUpperCase() : out[0].toUpperCase() + out.slice(1);
}
const isUpperLetter = (c: string | undefined) => !!c && c !== c.toLowerCase();

const RUSSIAN: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ъ: 'ʺ', ы: 'y', ь: 'ʹ', э: 'e', ю: 'yu', я: 'ya',
};

export function romanizeRussian(text: string): string {
  const chars = Array.from(text.normalize('NFC'));
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const low = c.toLowerCase();
    if (low in RUSSIAN) { out += withCase(c, RUSSIAN[low], isUpperLetter(chars[i + 1]) || isUpperLetter(chars[i - 1])); continue; }
    // A stress mark typed on a vowel (а́) decomposes to the vowel and U+0301, which we keep.
    const [base, ...rest] = Array.from(c.normalize('NFD'));
    const lb = base.toLowerCase();
    if (lb in RUSSIAN && rest.length) { out += (withCase(base, RUSSIAN[lb], false) + rest.join('')).normalize('NFC'); continue; }
    out += c;
  }
  return out.normalize('NFC');
}

const GREEK: Record<string, string> = {
  α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x',
  ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o',
};
/** After αυ, ευ, ηυ the υ is v before vowels and voiced consonants, f otherwise. */
const VOICED_AFTER_U = new Set(Array.from('αεηιουωβγδζλμνρ'));
const NASAL_G: Record<string, string> = { γ: 'ng', κ: 'gk', ξ: 'nx', χ: 'nch' };

interface GreekLetter { src: string; base: string; accent: boolean; diaeresis: boolean }

function greekLetters(text: string): GreekLetter[] {
  return Array.from(text.normalize('NFC')).map((src) => {
    const [b, ...marks] = Array.from(src.normalize('NFD'));
    return { src, base: b.toLowerCase(), accent: marks.includes(ACUTE), diaeresis: marks.includes('̈') };
  });
}

export function romanizeGreek(text: string): string {
  const L = greekLetters(text);
  let out = '';
  /** accentAt: index in value that takes the stress mark, or -1 for none. */
  const emit = (i: number, value: string, accentAt = L[i].accent ? 0 : -1) => {
    const upper = L[i].src !== L[i].src.toLowerCase();
    const nextUpper = isUpperLetter(L[i + 1]?.src) || (i > 0 && isUpperLetter(L[i - 1]?.src));
    let v = upper ? (nextUpper ? value.toUpperCase() : value[0].toUpperCase() + value.slice(1)) : value;
    if (accentAt >= 0) v = (v.slice(0, accentAt + 1) + ACUTE + v.slice(accentAt + 1)).normalize('NFC');
    out += v;
  };
  for (let i = 0; i < L.length; i++) {
    const { base } = L[i];
    const next = L[i + 1];
    if (!(base in GREEK)) { out += L[i].src; continue; }
    // ου → ou (unless the υ carries a diaeresis, as in προϋπόθεση)
    if (base === 'ο' && next?.base === 'υ' && !next.diaeresis) {
      emit(i, 'ou', next.accent ? 1 : L[i].accent ? 0 : -1); i++; continue;
    }
    // αυ, ευ, ηυ → av/af, ev/ef, iv/if
    if ((base === 'α' || base === 'ε' || base === 'η') && next?.base === 'υ' && !next.diaeresis) {
      const after = L[i + 2]?.base;
      const v = GREEK[base] + (after && VOICED_AFTER_U.has(after) ? 'v' : 'f');
      emit(i, v, next.accent || L[i].accent ? 0 : -1); i++; continue;
    }
    // γγ, γκ, γξ, γχ
    if (base === 'γ' && next && next.base in NASAL_G) { emit(i, NASAL_G[next.base]); i++; continue; }
    emit(i, GREEK[base]);
  }
  return out.normalize('NFC');
}
