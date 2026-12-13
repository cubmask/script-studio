// Unicode-aware text helpers built on Intl.Segmenter (ICU) — no regex "letters".

const segCache = new Map<string, Intl.Segmenter>();
function segmenter(locale: string, granularity: 'grapheme' | 'word'): Intl.Segmenter {
  const k = locale + granularity;
  let s = segCache.get(k);
  if (!s) { s = new Intl.Segmenter(locale, { granularity }); segCache.set(k, s); }
  return s;
}

export function graphemes(text: string, locale = 'und'): string[] {
  return Array.from(segmenter(locale, 'grapheme').segment(text), (s) => s.segment);
}

/** Word-like segments (ICU dictionary segmentation handles Thai and Japanese). */
export function wordSegments(text: string, locale: string): string[] {
  const out: string[] = [];
  for (const s of segmenter(locale, 'word').segment(text)) {
    if (s.isWordLike) out.push(s.segment);
  }
  return out;
}

/** True if a grapheme contains at least one letter or mark (excludes spaces, digits, punctuation). */
export function isLetterish(g: string): boolean {
  return /[\p{L}\p{M}]/u.test(g);
}

export function dedupe<T>(items: T[], key: (t: T) => string): T[] {
  const seen = new Set<string>(); const out: T[] = [];
  for (const it of items) { const k = key(it); if (!seen.has(k)) { seen.add(k); out.push(it); } }
  return out;
}

/** List separators users commonly type between vocabulary items (Latin, Arabic, CJK, Ethiopic). */
export const LIST_SEPARATORS = /[\n,;،؛、，；፣፤]+/u;
