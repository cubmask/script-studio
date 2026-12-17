// Font loading and complex-script shaping via HarfBuzz (compiled to WebAssembly).
// Every piece of text in a worksheet is shaped here, so the preview and the PDF
// get identical, correctly shaped glyphs (Arabic joining, Thai mark stacking,
// Hebrew niqqud, Vietnamese stacked diacritics, Hangul, Ethiopic, CJK).
import * as hb from 'harfbuzzjs';
import bidiFactory from 'bidi-js';
import type { Direction, PlacedGlyph } from './types';

const bidi = bidiFactory();
const RTL_CHARS = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/u;

export type FontLoader = (file: string) => Promise<ArrayBuffer | Uint8Array>;

export interface InkBox { xMin: number; xMax: number; yMin: number; yMax: number } // font units, y up

export interface ShapedRun {
  fontKey: string;
  upem: number;
  glyphs: PlacedGlyph[]; // font units, x to the right, y up, origin at run start baseline
  advance: number;       // font units
  ink: InkBox | null;    // union of glyph ink boxes; null for blank text
  missing: number;       // number of .notdef glyphs (unsupported characters)
}

interface LoadedFont { key: string; font: hb.Font; upem: number }

export interface ShapeOptions {
  direction: Direction; script?: string; language?: string;
  /** OpenType features, e.g. ['palt'] for proportional CJK in running text. */
  features?: string[];
}

export class FontRegistry {
  private fonts = new Map<string, LoadedFont>();
  private pending = new Map<string, Promise<LoadedFont>>();
  private pathCache = new Map<string, string>();
  private extentsCache = new Map<string, InkBox | null>();
  private shapeCache = new Map<string, ShapedRun>();

  constructor(private loader: FontLoader) {}

  async load(file: string): Promise<string> {
    if (this.fonts.has(file)) return file;
    let p = this.pending.get(file);
    if (!p) {
      p = (async () => {
        const data = await this.loader(file);
        const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
        const face = new hb.Face(new hb.Blob(bytes));
        const font = new hb.Font(face);
        const lf = { key: file, font, upem: face.upem };
        this.fonts.set(file, lf);
        return lf;
      })();
      this.pending.set(file, p);
    }
    await p;
    return file;
  }

  isLoaded(file: string) { return this.fonts.has(file); }

  private get(key: string): LoadedFont {
    const f = this.fonts.get(key);
    if (!f) throw new Error(`Font not loaded: ${key}`);
    return f;
  }

  upem(key: string) { return this.get(key).upem; }

  /** True when the font has a glyph for every non-control code point in `text`. */
  covers(key: string, text: string): boolean {
    const { font } = this.get(key);
    for (const ch of text) {
      const cp = ch.codePointAt(0)!;
      if (cp < 0x20 || cp === 0x200c || cp === 0x200d || cp === 0x200f || cp === 0x200e) continue;
      if (/\s/u.test(ch)) continue;
      if (!font.nominalGlyph(cp)) return false;
    }
    return true;
  }

  shape(key: string, text: string, opts: ShapeOptions): ShapedRun {
    const cacheKey = `${key}\u0000${opts.direction}\u0000${opts.script ?? ''}\u0000${opts.language ?? ''}\u0000${opts.features?.join(',') ?? ''}\u0000${text}`;
    const hit = this.shapeCache.get(cacheKey);
    if (hit) return hit;
    const { font, upem } = this.get(key);
    const buf = new hb.Buffer();
    buf.addText(text);
    buf.guessSegmentProperties();
    buf.setDirection(opts.direction === 'rtl' ? hb.Direction.RTL : hb.Direction.LTR);
    if (opts.script) buf.setScript(opts.script);
    if (opts.language) buf.setLanguage(opts.language);
    const features = opts.features?.map((f) => hb.Feature.fromString(f)).filter((f): f is hb.Feature => !!f);
    hb.shape(font, buf, features?.length ? features : undefined);
    const items = buf.getGlyphInfosAndPositions();
    // HarfBuzz returns RTL runs in visual (left-to-right) order, so we can always lay out left to right.
    let x = 0; const glyphs: PlacedGlyph[] = []; let missing = 0;
    let ink: InkBox | null = null;
    for (const it of items) {
      const gid = it.codepoint;
      if (gid === 0) missing++;
      const gx = x + (it.xOffset ?? 0); const gy = it.yOffset ?? 0;
      glyphs.push({ gid, x: gx, y: gy });
      const e = this.glyphInk(key, gid);
      if (e) {
        const b = { xMin: gx + e.xMin, xMax: gx + e.xMax, yMin: gy + e.yMin, yMax: gy + e.yMax };
        ink = ink ? { xMin: Math.min(ink.xMin, b.xMin), xMax: Math.max(ink.xMax, b.xMax), yMin: Math.min(ink.yMin, b.yMin), yMax: Math.max(ink.yMax, b.yMax) } : b;
      }
      x += it.xAdvance ?? 0;
    }
    const run: ShapedRun = { fontKey: key, upem, glyphs, advance: x, ink, missing };
    if (this.shapeCache.size > 20000) this.shapeCache.clear();
    this.shapeCache.set(cacheKey, run);
    return run;
  }

  /**
   * Shapes a line that may mix directions (e.g. Arabic with digits or Latin words).
   * Runs the Unicode Bidirectional Algorithm (UAX #9), shapes each directional run
   * separately, then orders the runs visually (rule L2).
   */
  shapeLine(key: string, text: string, opts: ShapeOptions): ShapedRun {
    const mixed = opts.direction === 'rtl' ? /[\p{N}A-Za-z]/u.test(text) : RTL_CHARS.test(text);
    if (!mixed) return this.shape(key, text, opts);
    const { levels } = bidi.getEmbeddingLevels(text, opts.direction);
    const runs: { start: number; end: number; level: number }[] = [];
    for (let i = 0; i < text.length; i++) {
      const lv = levels[i];
      const last = runs[runs.length - 1];
      if (last && last.level === lv) last.end = i + 1; else runs.push({ start: i, end: i + 1, level: lv });
    }
    if (runs.length === 1) return this.shape(key, text, { ...opts, direction: runs[0].level % 2 ? 'rtl' : 'ltr' });
    const maxLevel = Math.max(...runs.map((r) => r.level));
    const minOdd = Math.min(...runs.map((r) => (r.level % 2 ? r.level : r.level + 1)));
    const order = runs.slice();
    for (let lv = maxLevel; lv >= minOdd; lv--) {
      for (let i = 0; i < order.length; ) {
        if (order[i].level >= lv) {
          let j = i;
          while (j < order.length && order[j].level >= lv) j++;
          const rev = order.slice(i, j).reverse();
          order.splice(i, j - i, ...rev);
          i = j;
        } else i++;
      }
    }
    let x = 0; const glyphs: PlacedGlyph[] = []; let missing = 0; let ink: InkBox | null = null;
    for (const r of order) {
      const sub = this.shape(key, text.slice(r.start, r.end), { ...opts, direction: r.level % 2 ? 'rtl' : 'ltr' });
      for (const g of sub.glyphs) glyphs.push({ gid: g.gid, x: g.x + x, y: g.y });
      if (sub.ink) {
        const b = { xMin: sub.ink.xMin + x, xMax: sub.ink.xMax + x, yMin: sub.ink.yMin, yMax: sub.ink.yMax };
        ink = ink ? { xMin: Math.min(ink.xMin, b.xMin), xMax: Math.max(ink.xMax, b.xMax), yMin: Math.min(ink.yMin, b.yMin), yMax: Math.max(ink.yMax, b.yMax) } : b;
      }
      missing += sub.missing; x += sub.advance;
    }
    return { fontKey: key, upem: this.get(key).upem, glyphs, advance: x, ink, missing };
  }

  glyphInk(key: string, gid: number): InkBox | null {
    const ck = `${key}#${gid}`;
    if (this.extentsCache.has(ck)) return this.extentsCache.get(ck)!;
    const e = this.get(key).font.glyphExtents(gid);
    const box = e && e.width !== 0 && e.height !== 0
      ? { xMin: e.xBearing, xMax: e.xBearing + e.width, yMin: e.yBearing + e.height, yMax: e.yBearing }
      : null;
    this.extentsCache.set(ck, box);
    return box;
  }

  /** SVG path data for a glyph outline in font units (y up). */
  glyphPath(key: string, gid: number): string {
    const ck = `${key}#${gid}`;
    let d = this.pathCache.get(ck);
    if (d === undefined) {
      d = this.get(key).font.glyphToPath(gid);
      this.pathCache.set(ck, d);
    }
    return d;
  }
}
