// The faint letter behind an authored writing guide, placed exactly as on the authoring sheet:
// the script's sample letters span y 12 – 97 of the 109 box, and each letter is centred by its advance.
import type { FontRegistry } from './fonts';
import type { StrokeData } from './strokes';

export interface Ghost { fontKey: string; scale: number; glyphs: { gid: number; x: number; y: number }[] }

const frames = new WeakMap<FontRegistry, Map<string, { s: number; base: number } | null>>();

/** Glyph positions in the 109 box (y down), or null when there is no font for this guide or it is not loaded. */
export function ghostOf(reg: FontRegistry, data: StrokeData): Ghost | null {
  const g = data.ghost;
  if (!g || !reg.isLoaded(g.font)) return null;
  let cache = frames.get(reg);
  if (!cache) { cache = new Map(); frames.set(reg, cache); }
  const key = `${g.font}|${g.sample}`;
  if (!cache.has(key)) {
    const run = reg.shape(g.font, g.sample, { direction: 'ltr' });
    let top = -Infinity, bot = Infinity;
    for (const gl of run.glyphs) {
      const ink = reg.glyphInk(g.font, gl.gid);
      if (ink) { top = Math.max(top, ink.yMax + gl.y); bot = Math.min(bot, ink.yMin + gl.y); }
    }
    cache.set(key, top > bot ? { s: 85 / (top - bot), base: 12 + top * (85 / (top - bot)) } : null);
  }
  const f = cache.get(key);
  if (!f) return null;
  const run = reg.shape(g.font, data.char, { direction: 'ltr' });
  if (!run.glyphs.length) return null;
  const ox = 54.5 - (run.advance / 2) * f.s;
  return { fontKey: g.font, scale: f.s, glyphs: run.glyphs.map((gl) => ({ gid: gl.gid, x: ox + gl.x * f.s, y: f.base - gl.y * f.s })) };
}
