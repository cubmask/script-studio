// Stroke-order data, loaded on demand.
// Japanese: KanjiVG (CC BY-SA 3.0), per 256-code-point block. Nothing is derived from font outlines.
// Mandarin: Make Me a Hanzi centre lines (Arphic Public License), same block format, in its own registry because
// the same character can be written in a different order, or a different shape, in Japan and China.
// Other non-Latin scripts: writing guides authored for Script Studio (see guides.ts), one file per script.
import { parsePath, samplePath, segsToD, smoothPolyline, type Seg } from './svgpath';
import { composeHangul, GUIDE_SCRIPTS, guideScriptOf, parseGuideFile, type GuideScript, type GuideTable } from './guides';

export interface RawStrokes { s: string[]; n: [number, number][] }
export interface StrokeData {
  char: string;
  /** Absolute M/L/C/Z paths in a 109 x 109 box (KanjiVG's), in stroke order. */
  paths: string[];
  segs: Seg[][];
  /** Where each stroke number goes. */
  numbers: [number, number][];
  /** First and last point of each stroke (writing direction). */
  ends: { start: [number, number]; end: [number, number] }[];
  /** Where the data comes from. */
  source: 'kanjivg' | 'hanzi' | 'guide';
  /** For authored guides: the font the strokes were drawn over, to show the letter faintly behind them. */
  ghost?: { font: string; sample: string };
}
export const STROKE_BOX = 109;
export const STROKE_SOURCE = {
  kanjivg: 'KanjiVG (CC BY-SA 3.0, kanjivg.tagaini.net)',
  hanzi: 'Make Me a Hanzi (Arphic Public License, github.com/skishore/makemeahanzi)',
};

export type BlockLoader = (block: string) => Promise<Record<string, RawStrokes> | null>;
/** Returns the text of public/strokes/guides/<id>.txt, or null. */
export type GuideLoader = (id: string) => Promise<string | null>;

const KANJIVG = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々〆ヶ]/u;

export class StrokeRegistry {
  private blocks = new Map<string, Promise<Record<string, RawStrokes> | null>>();
  private ready = new Map<string, Record<string, RawStrokes> | null>();
  private guideFiles = new Map<string, Promise<GuideTable | null>>();
  private guides = new Map<string, GuideTable>();
  private parsed = new Map<string, StrokeData | null>();
  constructor(private loader: BlockLoader, private guideLoader?: GuideLoader, private source: 'kanjivg' | 'hanzi' = 'kanjivg') {}

  private blockOf(ch: string) { return (ch.codePointAt(0)! >> 8).toString(16).padStart(3, '0'); }

  /** Loads the data needed for every character in `text`. */
  async ensure(text: string) {
    const need = new Set<string>();
    const scripts = new Set<GuideScript>();
    for (const ch of text) {
      if (KANJIVG.test(ch)) need.add(this.blockOf(ch));
      else { const g = guideScriptOf(ch); if (g) scripts.add(g); }
    }
    await Promise.all([
      ...[...need].map(async (b) => {
        if (!this.blocks.has(b)) this.blocks.set(b, this.loader(b).catch(() => null));
        this.ready.set(b, await this.blocks.get(b)!);
      }),
      ...[...scripts].map(async (g) => {
        if (!this.guideLoader) return;
        if (!this.guideFiles.has(g.id)) {
          this.guideFiles.set(g.id, this.guideLoader(g.id).then((t) => (t ? parseGuideFile(t) : null)).catch(() => null));
        }
        const table = await this.guideFiles.get(g.id)!;
        if (table) { this.guides.set(g.id, table); this.parsed.clear(); }
      }),
    ]);
  }

  /** Fonts that authored guides for `text` are drawn over (load them to show the faint letter). */
  ghostFonts(text: string): string[] {
    const out = new Set<string>();
    for (const ch of text) { const g = guideScriptOf(ch); if (g?.font) out.add(g.font); }
    return [...out];
  }

  private guidePaths(ch: string): { paths: string[]; script?: GuideScript } | null {
    const script = guideScriptOf(ch);
    const own = script && this.guides.get(script.id);
    if (own?.[ch]) return { paths: own[ch], script };
    if (script?.id === 'hang' && own) { const h = composeHangul(own, ch); return h ? { paths: h } : null; }
    // A letter with accents: its base letter's strokes, then each mark's.
    const parts = [...ch.normalize('NFD')];
    if (parts.length > 1 && script) {
      const lookup = (c: string) => own?.[c] ?? [...this.guides.values()].find((t) => t[c])?.[c];
      const all = parts.map(lookup);
      if (all.every(Boolean)) return { paths: all.flat() as string[], script };
    }
    // A combining mark on its own (Greek tonos, Hebrew points) belongs to no one script.
    if (!script && /\p{M}/u.test(ch)) for (const t of this.guides.values()) if (t[ch]) return { paths: t[ch] };
    return null;
  }

  get(ch: string): StrokeData | null {
    if (this.parsed.has(ch)) return this.parsed.get(ch)!;
    let data: StrokeData | null = null;
    const cps = [...ch];
    const raw = cps.length === 1 ? this.ready.get(this.blockOf(ch))?.[ch] : undefined;
    if (raw) {
      const segs = raw.s.map(parsePath).map((s) => (this.source === 'hanzi' ? smoothPolyline(s) : s));
      data = { char: ch, segs, paths: segs.map(segsToD), numbers: raw.n, ends: endsOf(segs), source: this.source };
    } else {
      let g = this.guidePaths(ch);
      // A cluster such as क + ि: each code point's strokes, in the order they are typed.
      if (!g && cps.length > 1) {
        const all = cps.map((c) => this.guidePaths(c));
        if (all.every(Boolean)) g = { paths: all.flatMap((x) => x!.paths), script: all[0]!.script };
      }
      if (g) {
        const segs = g.paths.map(parsePath);
        const ends = endsOf(segs);
        data = {
          char: ch, segs, paths: segs.map(segsToD), ends, source: 'guide',
          numbers: ends.map((e) => e.start),
          ghost: g.script?.font && g.script.sample ? { font: g.script.font, sample: g.script.sample } : undefined,
        };
      }
    }
    this.parsed.set(ch, data);
    return data;
  }
}

const endsOf = (segs: Seg[][]) => segs.map((sg) => { const p = samplePath(sg, 4); return { start: p[0], end: p[p.length - 1] }; });

/** True when the registry can have data for this script at all (used for UI wording). */
export const hasGuide = (ch: string) => KANJIVG.test(ch) || GUIDE_SCRIPTS.some((g) => g.test.test(ch));
