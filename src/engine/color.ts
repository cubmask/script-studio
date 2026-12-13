/**
 * Tracing copies are lighter versions of the model. They are drawn as an opaque colour mixed with the
 * white page rather than with transparency, because glyphs that overlap (Devanagari and Gurmukhi head
 * lines, Arabic and Nastaliq joins) would otherwise darken where they meet.
 */
export function onWhite(hex: string, opacity: number): string {
  if (opacity >= 1) return hex;
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const mix = (i: number) => Math.round(255 - (255 - parseInt(full.slice(i, i + 2), 16)) * Math.max(0, opacity));
  return `#${[0, 2, 4].map((i) => mix(i).toString(16).padStart(2, '0')).join('')}`;
}
