// Verified stroke-order data (KanjiVG, CC BY-SA 3.0) loaded per 256-code-point block on demand.
// Nothing here is derived from font outlines: characters without data simply have no stroke order.
import { parsePath, samplePath, segsToD, type Seg } from './svgpath';

export interface RawStrokes { s: string[]; n: [number, number][] }
export interface StrokeData {
  char: string;
  /** Absolute M/L/C/Z paths in KanjiVG's 109 x 109 box, in stroke order. */
  paths: string[];
  segs: Seg[][];
  /** Where KanjiVG places each stroke number. */
  numbers: [number, number][];
  /** First and last point of each stroke (writing direction). */
  ends: { start: [number, number]; end: [number, number] }[];
}
export const STROKE_BOX = 109;
export const STROKE_SOURCE = 'KanjiVG (CC BY-SA 3.0, kanjivg.tagaini.net)';

export type BlockLoader = (block: string) => Promise<Record<string, RawStrokes> | null>;

export class StrokeRegistry {
  private blocks = new Map<string, Promise<Record<string, RawStrokes> | null>>();
  private ready = new Map<string, Record<string, RawStrokes> | null>();
  private parsed = new Map<string, StrokeData | null>();
  constructor(private loader: BlockLoader) {}

  private blockOf(ch: string) { return (ch.codePointAt(0)! >> 8).toString(16).padStart(3, '0'); }

  /** Loads the blocks needed for every character in `text`. */
  async ensure(text: string) {
    const need = new Set<string>();
    for (const ch of text) if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々〆ヶ]/u.test(ch)) need.add(this.blockOf(ch));
    await Promise.all([...need].map(async (b) => {
      if (!this.blocks.has(b)) this.blocks.set(b, this.loader(b).catch(() => null));
      this.ready.set(b, await this.blocks.get(b)!);
    }));
  }

  get(ch: string): StrokeData | null {
    if (this.parsed.has(ch)) return this.parsed.get(ch)!;
    const raw = this.ready.get(this.blockOf(ch))?.[ch];
    if (!raw) return null;
    const segs = raw.s.map(parsePath);
    const data: StrokeData = {
      char: ch, segs, paths: segs.map(segsToD), numbers: raw.n,
      ends: segs.map((sg) => { const p = samplePath(sg, 4); return { start: p[0], end: p[p.length - 1] }; }),
    };
    this.parsed.set(ch, data);
    return data;
  }
}
