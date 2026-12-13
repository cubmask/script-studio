// Revised Romanization of Korean (Ministry of Culture, 2000), computed from Hangul.
// Applies the pronunciation rules RR itself encodes: liaison, final-consonant neutralisation,
// nasalisation, ㄹ assimilation, and ㅎ aspiration/silencing. Not applied: tensification
// (RR does not mark it), n-insertion, and lexical exceptions — so output can differ for some words.

const INITIALS = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const MEDIALS = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
// Final index (0 = none) → [jamo, initial index when carried to a following vowel, second part for clusters]
// Finals: none ㄱ ㄲ ㄳ ㄴ ㄵ ㄶ ㄷ ㄹ ㄺ ㄻ ㄼ ㄽ ㄾ ㄿ ㅀ ㅁ ㅂ ㅄ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ
/** Sound of a final before a consonant or at word end (7 representative sounds). */
const FINAL_SOUND = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
/** Before a vowel: [what stays as final (index), initial index that moves to the next syllable]. -1 = nothing moves. */
const LIAISON: Record<number, [number, number]> = {
  1: [0, 0], 2: [0, 1], 3: [1, 9], 4: [0, 2], 5: [4, 12], 6: [4, -1], 7: [0, 3], 8: [0, 5], 9: [8, 0], 10: [8, 6],
  11: [8, 7], 12: [8, 9], 13: [8, 16], 14: [8, 17], 15: [8, -1], 16: [0, 6], 17: [0, 7], 18: [17, 9], 19: [0, 9],
  20: [0, 10], 21: [21, -1], 22: [0, 12], 23: [0, 14], 24: [0, 15], 25: [0, 16], 26: [0, 17], 27: [0, -1],
};
const H_FINALS = new Set([6, 15, 27]); // ㄶ ㅀ ㅎ
const ASPIRATE: Record<number, number> = { 0: 15, 3: 16, 12: 14 }; // ㄱ→ㅋ, ㄷ→ㅌ, ㅈ→ㅊ after ㅎ

interface Syl { i: number; m: number; f: number }
const decompose = (ch: string): Syl | null => {
  const c = ch.codePointAt(0)! - 0xac00;
  if (c < 0 || c > 11171) return null;
  return { i: Math.floor(c / 588), m: Math.floor((c % 588) / 28), f: c % 28 };
};

const L_INITIAL = 99; // ㄹ pronounced [l] after ㄹ/ㄴ (신라 → silla)

function romanizeHangulRun(run: string): string {
  const S = [...run].map((ch) => decompose(ch)!);
  const ini = S.map((s) => s.i);
  let out = '';
  for (let k = 0; k < S.length; k++) {
    const i = ini[k];
    out += i === 11 || i < 0 ? '' : i === L_INITIAL ? 'l' : INITIALS[i];
    out += MEDIALS[S[k].m];
    const f = S[k].f;
    if (!f) continue;
    if (k === S.length - 1) { out += FINAL_SOUND[f]; continue; }
    const ni = ini[k + 1];
    if (ni === 11) { // vowel follows: the final carries over (liaison)
      const [stay, move] = LIAISON[f];
      out += stay ? FINAL_SOUND[stay] : '';
      if (move >= 0) ini[k + 1] = move;
      continue;
    }
    if (H_FINALS.has(f) && ASPIRATE[ni] !== undefined) { // 좋다 → jota
      out += f === 15 ? 'l' : f === 6 ? 'n' : '';
      ini[k + 1] = ASPIRATE[ni];
      continue;
    }
    let snd = FINAL_SOUND[f];
    if (ni === 2 || ni === 6) { // nasalisation before ㄴ/ㅁ
      if (snd === 'k') snd = 'ng'; else if (snd === 't') snd = 'n'; else if (snd === 'p') snd = 'm';
      else if (snd === 'l' && ni === 2) ini[k + 1] = L_INITIAL;
    } else if (ni === 5) { // before ㄹ
      if (snd === 'n' || snd === 'l') { snd = 'l'; ini[k + 1] = L_INITIAL; }
      else {
        if (snd === 'k') snd = 'ng'; else if (snd === 'p') snd = 'm'; else if (snd === 't') snd = 'n';
        ini[k + 1] = 2;
      }
    }
    out += snd;
  }
  return out;
}

/** Romanises Hangul text; non-Hangul characters (and standalone jamo) pass through unchanged. */
export function romanizeKorean(text: string): string {
  return text.normalize('NFC').split(/([가-힣]+)/).map((p) => (/^[가-힣]+$/.test(p) ? romanizeHangulRun(p) : p)).join('');
}

/** Romanisation of standalone learning jamo (ㄱ = g/k). */
export const JAMO_NAMES: Record<string, string> = {
  'ㄱ': 'g/k', 'ㄴ': 'n', 'ㄷ': 'd/t', 'ㄹ': 'r/l', 'ㅁ': 'm', 'ㅂ': 'b/p', 'ㅅ': 's', 'ㅇ': '–/ng', 'ㅈ': 'j', 'ㅊ': 'ch', 'ㅋ': 'k', 'ㅌ': 't', 'ㅍ': 'p', 'ㅎ': 'h',
  'ㄲ': 'kk', 'ㄸ': 'tt', 'ㅃ': 'pp', 'ㅆ': 'ss', 'ㅉ': 'jj',
  'ㅏ': 'a', 'ㅑ': 'ya', 'ㅓ': 'eo', 'ㅕ': 'yeo', 'ㅗ': 'o', 'ㅛ': 'yo', 'ㅜ': 'u', 'ㅠ': 'yu', 'ㅡ': 'eu', 'ㅣ': 'i',
  'ㅐ': 'ae', 'ㅒ': 'yae', 'ㅔ': 'e', 'ㅖ': 'ye', 'ㅘ': 'wa', 'ㅙ': 'wae', 'ㅚ': 'oe', 'ㅝ': 'wo', 'ㅞ': 'we', 'ㅟ': 'wi', 'ㅢ': 'ui',
};
