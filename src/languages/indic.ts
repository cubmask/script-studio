import { graphemes } from '../engine/text';

/**
 * Grapheme cells for Brahmic scripts. ICU groups Devanagari conjuncts (क्ष) into one grapheme,
 * but not Gurmukhi ones (ਸ੍ਰ splits into ਸ੍ + ਰ), so a cluster that ends in the virama is
 * joined to the next one: a subjoined (pairin) letter never sits in a cell of its own.
 */
export function brahmicClusters(text: string, locale: string, virama: string): string[] {
  const out: string[] = [];
  for (const g of graphemes(text, locale)) {
    const prev = out[out.length - 1];
    if (prev !== undefined && prev.endsWith(virama) && /^\p{L}/u.test(g)) out[out.length - 1] = prev + g;
    else out.push(g);
  }
  return out;
}
