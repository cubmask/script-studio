// The worksheet layout engine. Produces a DocumentModel of vector primitives that both
// the SVG preview and the PDF exporter draw, so pagination and positions are identical.
import type {
  CellGuideId, ContentUnit, DocumentModel, GlyphsPrim, GuideId, LineGuideId, PageModel,
  Primitive, SlotKind, WorksheetConfig,
} from './types';
import { isCellGuide } from './types';
import type { FontRegistry, ShapedRun } from './fonts';
import type { LanguageAdapter } from '../languages/types';
import { graphemes, wordSegments } from './text';
import { STROKE_BOX, type StrokeData, type StrokeRegistry } from './strokes';
import { samplePath } from './svgpath';
import { ghostOf } from './ghost';

export const MM = 72 / 25.4;
export const PAPER: Record<string, [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] };

const COLORS = {
  ink: '#111111', trace: '#000000', outline: '#333333',
  guide: '#7fa6c4', guideInner: '#b7cfe2', guideStrong: '#5d87a8', label: '#555555', faint: '#999999',
  strokeDone: '#9aa6b2', strokeNow: '#b4381c',
};
export const ACTIVITY_NAMES = { trace: 'Tracing', recall: 'Write from memory', recognition: 'Recognition', dictation: 'Dictation', progressive: 'Trace, copy, recall', cloze: 'Fill the gaps' } as const;

export interface LayoutFonts {
  registry: FontRegistry;
  scriptFont: string; // loaded font key for the language
  uiFont: string;     // loaded font key for Latin labels
  /** Stroke-order data (KanjiVG for Japanese, Make Me a Hanzi for Mandarin, authored guides for other scripts); only used when cfg.strokeOrder is on. */
  strokes?: StrokeRegistry;
}

interface Metrics { top: number; bottom: number; bodyTop: number; ascTop: number; descBottom: number }
interface Block { height: number; render(y: number): Primitive[] }
interface Group { blocks: Block[]; gapAfter: number }

export function resolveGuide(cfg: WorksheetConfig, a: LanguageAdapter): GuideId {
  if (cfg.guide !== 'auto' && a.guides.includes(cfg.guide)) return cfg.guide;
  return a.recommendedGuide[cfg.mode];
}

export function pageSize(cfg: WorksheetConfig): [number, number] {
  const [w, h] = PAPER[cfg.paper];
  return cfg.orientation === 'portrait' ? [w, h] : [h, w];
}

function kindAt(pos: number, cfg: WorksheetConfig, limitBlanks: boolean): SlotKind | null {
  const m = cfg.modelCount, d = cfg.darkTraceCount, l = cfg.lightTraceCount;
  if (pos < m) return 'model';
  if (pos < m + d) return 'dark';
  if (pos < m + d + l) return 'light';
  if (limitBlanks && cfg.blankCount > 0 && pos >= m + d + l + cfg.blankCount) return null;
  return 'blank';
}

export function layoutWorksheet(
  units: ContentUnit[], cfg: WorksheetConfig, a: LanguageAdapter, fonts: LayoutFonts,
): DocumentModel {
  const { registry: reg, scriptFont, uiFont } = fonts;
  const warnings: string[] = [];
  const guide = resolveGuide(cfg, a);
  const cellMode = isCellGuide(guide);
  const [W, H] = pageSize(cfg);
  const margin = Math.max(5, Math.min(40, cfg.marginMm)) * MM;
  const x0 = margin, x1 = W - margin, contentW = x1 - x0;
  const footerH = cfg.pageNumbers ? 16 : 0;
  const bodyBottom = H - margin - footerH;
  const shapeOpts = { direction: a.direction, language: a.locale };
  const shape = (t: string) => reg.shapeLine(scriptFont, t, shapeOpts);
  const upem = reg.upem(scriptFont);

  // ---------- missing-glyph check ----------
  const missingChars = new Set<string>();
  for (const u of units) for (const ch of u.text) {
    if (/\s/u.test(ch)) continue;
    if (!reg.covers(scriptFont, ch)) missingChars.add(ch);
  }
  if (missingChars.size) warnings.push(`The selected font has no glyph for: ${[...missingChars].slice(0, 20).join(' ')}. These print as empty boxes; try the other font or check the language.`);
  if (a.joining && cellMode && cfg.mode !== 'character') warnings.push('Square cells split joined words into isolated letters. Use the connected-script guide to keep joining.');

  // ---------- script metrics (font units, y up), widened to fit every unit so nothing clips ----------
  // With content: the guide letters plus every unit's real ink, so the script is as large as
  // possible without any mark being clipped. Without content: the adapter's worst-case sample.
  const inkTop = (s: string | undefined, d: number) => (s ? shape(s).ink?.yMax ?? d : d);
  const inkBottom = (s: string | undefined, d: number) => (s ? shape(s).ink?.yMin ?? d : d);
  const sampleInk = shape(a.metrics.extentSample).ink;
  let top: number, bottom: number;
  if (units.length) {
    const refs = [a.metrics.bodyTop, a.metrics.ascTop, a.metrics.descBottom].filter(Boolean).join('');
    const refInk = shape(refs).ink;
    top = refInk?.yMax ?? upem * 0.7; bottom = Math.min(0, refInk?.yMin ?? 0);
    for (const u of units) {
      const ink = shape(u.text).ink;
      if (ink) { top = Math.max(top, ink.yMax); bottom = Math.min(bottom, ink.yMin); }
    }
  } else {
    top = sampleInk?.yMax ?? upem * 0.8; bottom = sampleInk?.yMin ?? -upem * 0.2;
  }
  const met: Metrics = {
    top, bottom,
    bodyTop: inkTop(a.metrics.bodyTop, top * 0.6),
    ascTop: inkTop(a.metrics.ascTop, top),
    descBottom: inkBottom(a.metrics.descBottom, bottom),
  };
  const extent = Math.max(1, met.top - met.bottom);

  // ---------- primitive helpers ----------
  const glyphPrim = (run: ShapedRun, ox: number, baseline: number, s: number, kind: SlotKind, text: string): GlyphsPrim | null => {
    if (kind === 'blank' || !run.glyphs.length) return null;
    const style = kind === 'model' ? 'fill' : cfg.traceStyle;
    const baseOpacity = kind === 'model' ? 1 : kind === 'dark' ? cfg.darkOpacity : cfg.lightOpacity;
    const opacity = style === 'fill' ? baseOpacity : Math.min(1, baseOpacity * 2.2);
    if (opacity <= 0) return null;
    return {
      type: 'glyphs', fontKey: run.fontKey, scale: s, text,
      glyphs: run.glyphs.map((g) => ({ gid: g.gid, x: ox + g.x * s, y: baseline - g.y * s })),
      color: kind === 'model' ? COLORS.ink : style === 'fill' ? COLORS.trace : COLORS.outline,
      opacity, style,
    };
  };
  const line = (xa: number, ya: number, xb: number, yb: number, color: string, width: number, dash?: number[]): Primitive =>
    ({ type: 'line', x1: xa, y1: ya, x2: xb, y2: yb, color, width, dash });

  /** Shapes a label, falling back from the UI font to the script font per run (for titles, readings). */
  const label = (text: string, sizePt: number, x: number, baseline: number, align: 'left' | 'right' | 'center' | 'measure', color = COLORS.label): Primitive[] => {
    if (!text) return [];
    type Run = { font: string; text: string };
    const runs: Run[] = [];
    for (const ch of text) {
      const neutral = /[\s\p{P}\p{N}]/u.test(ch);
      // Spaces and punctuation stay with the run before them, so RTL phrases shape as one run. CJK has no
      // bidi to protect, and its font's full-width spaces and · would leave gaps, so there they use the UI font.
      const font = neutral && runs.length && !(a.emBox && reg.covers(uiFont, ch)) ? runs[runs.length - 1].font
        : reg.covers(uiFont, ch) ? uiFont : scriptFont;
      if (runs.length && runs[runs.length - 1].font === font) runs[runs.length - 1].text += ch;
      else runs.push({ font, text: ch });
    }
    const shaped = runs.map((r) => {
      const isScript = r.font === scriptFont;
      // Labels are running text, so CJK uses proportional widths ('palt'): full-width kana and 。 look gappy at small sizes.
      const run = isScript ? reg.shapeLine(r.font, r.text, a.emBox ? { ...shapeOpts, features: ['palt'] } : shapeOpts) : reg.shape(r.font, r.text, { direction: 'ltr' });
      if (!(isScript && a.emBox)) return { run, s: sizePt / reg.upem(r.font), adv: run.advance };
      // Kana sit lower and smaller in the em box than Latin letters, so they get a touch more size to match,
      // and a proportional 。 or 、 at the end gets back a little of the space 'palt' took away.
      const tail = /[。、]$/u.test(r.text) ? run.upem * 0.3 : 0;
      return { run, s: (sizePt * 1.1) / reg.upem(r.font), adv: run.advance + tail };
    });
    const total = shaped.reduce((acc, r) => acc + r.adv * r.s, 0);
    if (align === 'measure') return [{ type: 'rect', x: 0, y: 0, w: total, h: 0 }];
    let cx = align === 'left' ? x : align === 'right' ? x - total : x - total / 2;
    const out: Primitive[] = [];
    for (const { run, s, adv } of shaped) {
      out.push({
        type: 'glyphs', fontKey: run.fontKey, scale: s, text: '', style: 'fill', color, opacity: 1,
        glyphs: run.glyphs.map((g) => ({ gid: g.gid, x: cx + g.x * s, y: baseline - g.y * s })),
      });
      cx += adv * s;
    }
    if (shaped.length) (out[0] as GlyphsPrim).text = text;
    return out;
  };
  const labelWidth = (text: string, sizePt: number) => (label(text, sizePt, 0, 0, 'measure')[0] as { w: number } | undefined)?.w ?? 0;
  /** Breaks a label into lines no wider than `maxW`: at spaces where it can, inside a word only when one word is too wide. */
  const wrapLabel = (text: string, sizePt: number, maxW: number): string[] => {
    if (!text || maxW <= 0 || labelWidth(text, sizePt) <= maxW) return text ? [text] : [];
    const out: string[] = [];
    let cur = '';
    const push = (t: string) => { if (t.trim()) out.push(t.trim()); };
    // Spaces and the script's own word breaks (Thai and Japanese have no spaces).
    const words = Array.from(new Intl.Segmenter(a.locale, { granularity: 'word' }).segment(text), (x) => x.segment);
    for (const w of words) {
      if (labelWidth(cur + w, sizePt) <= maxW) { cur += w; continue; }
      push(cur);
      cur = w.trimStart();
      if (labelWidth(cur, sizePt) > maxW) {
        let part = '';
        for (const gr of graphemes(cur, a.locale)) {
          if (labelWidth(part + gr, sizePt) <= maxW || !part) part += gr; else { push(part); part = gr; }
        }
        cur = part;
      }
    }
    push(cur);
    return out;
  };
  const LABEL_LEAD = 9.5;
  /** A label that wraps onto as many lines as it needs; `baseline` is the first line's. */
  const labelLines = (lines: string[], sizePt: number, x: number, baseline: number, align: 'left' | 'right', color = COLORS.label, lead = LABEL_LEAD) =>
    lines.flatMap((t, i) => label(t, sizePt, x, baseline + i * lead, align, color));

  // ---------- cell guides ----------
  const drawCell = (g: CellGuideId, x: number, y: number, c: number): Primitive[] => {
    const out: Primitive[] = [{ type: 'rect', x, y, w: c, h: c, stroke: g === 'genko' ? COLORS.guideStrong : COLORS.guide, width: 0.6 }];
    const dash = [2, 2], w = 0.4, col = COLORS.guideInner;
    if (g === 'cross' || g === 'diagonal' || g === 'syllable-block') {
      const d = g === 'syllable-block' ? [0.8, 1.6] : dash;
      out.push(line(x + c / 2, y, x + c / 2, y + c, col, w, d), line(x, y + c / 2, x + c, y + c / 2, col, w, d));
    }
    if (g === 'diagonal') out.push(line(x, y, x + c, y + c, col, w, dash), line(x + c, y, x, y + c, col, w, dash));
    if (g === 'nine') for (const f of [1 / 3, 2 / 3]) out.push(line(x + c * f, y, x + c * f, y + c, col, w, dash), line(x, y + c * f, x + c, y + c * f, col, w, dash));
    return out;
  };

  // ---------- line guides ----------
  const drawLineGuide = (g: LineGuideId, rowTop: number, rowH: number, base: number, s: number, xa = bx0, xb = bx1): Primitive[] => {
    const yTopInk = base - met.top * s, yBotInk = base - met.bottom * s;
    const yBody = base - met.bodyTop * s, yAsc = base - met.ascTop * s, yDesc = base - met.descBottom * s;
    const L = (y: number, color: string, width: number, dash?: number[]) => line(xa, y, xb, y, color, width, dash);
    switch (g) {
      case 'blank': return [];
      case 'ruled': return [L(base, COLORS.guide, 0.6)];
      case 'baseline': return [L(base, COLORS.guideStrong, 0.7), L(yBody, COLORS.guideInner, 0.4, [1, 2])];
      case 'four-line': return [L(yAsc, COLORS.guideInner, 0.4), L(yBody, COLORS.guide, 0.4, [2, 2]), L(base, COLORS.guideStrong, 0.7), L(yDesc, COLORS.guideInner, 0.4)];
      case 'three-line': return [L(yBody, COLORS.guide, 0.5), L((yBody + base) / 2, COLORS.guideInner, 0.4, [2, 2]), L(base, COLORS.guideStrong, 0.7)];
      case 'connected': return [L(yAsc, COLORS.guideInner, 0.4), L(yBody, COLORS.guideInner, 0.4, [1, 2]), L(base, COLORS.guideStrong, 0.8), L(yDesc, COLORS.guideInner, 0.4)];
      // Devanagari / Gurmukhi: the head line (shirorekha) is the strong reference; letters hang from it.
      case 'headline': return [L(yAsc, COLORS.guideInner, 0.4, [1, 2]), L(yBody, COLORS.guideStrong, 0.8), L(base, COLORS.guide, 0.5), L(yDesc, COLORS.guideInner, 0.4, [1, 2])];
      // Nastaliq: words slope down to the baseline, so no Naskh tooth line; the baseline-to-ascender band is split in thirds.
      case 'nastaliq': return [L(yAsc, COLORS.guideInner, 0.4), L(base - (base - yAsc) * (2 / 3), COLORS.guideInner, 0.4, [1, 2]), L(base - (base - yAsc) / 3, COLORS.guideInner, 0.4, [1, 2]), L(base, COLORS.guideStrong, 0.8), L(yDesc, COLORS.guideInner, 0.4)];
      case 'thai-zones': return [L(yTopInk, COLORS.guideInner, 0.4, [1, 2]), L(yBody, COLORS.guide, 0.4, [2, 2]), L(base, COLORS.guideStrong, 0.7), L(yBotInk, COLORS.guideInner, 0.4, [1, 2])];
    }
    void rowTop; void rowH;
    return [];
  };

  // ---------- body groups ----------
  const groups: Group[] = [];
  const annotationH = 11;
  const ANN_SIZE = 7.5;
  const annText = (u: ContentUnit) => [u.reading, u.translit, u.auto, u.meaning].filter(Boolean).join('  ·  ');
  const annMode = cfg.annotation;
  const keyItems: ContentUnit[] = [];
  // "Beside" reserves a column at the end of each row for the annotation.
  let reserve = 0;
  if (annMode === 'beside') {
    const widest = Math.max(0, ...units.map((u) => (annText(u) ? labelWidth(annText(u), ANN_SIZE) : 0)));
    if (widest > 0) reserve = Math.min(contentW * 0.35, widest + 10);
  }
  const rtl = a.direction === 'rtl';
  const bx0 = rtl ? x0 + reserve : x0, bx1 = rtl ? x1 : x1 - reserve, bW = bx1 - bx0;
  /** Left and right edges of the practice grid now being built. Cell grids are centred, so the labels and
   *  stroke strips above each item follow the grid rather than the page margin. Set by buildBody. */
  let ix0 = bx0, ix1 = bx1;
  // ---------- activity state ----------
  /** When set, each item gets this label instead of its annotation, and goes into the answer key. */
  let promptOf: ((u: ContentUnit) => string | null) | null = null;
  let showStrokes = false;
  const missingStrokes = new Set<string>();

  // ---------- stroke-order strips ----------
  /** Authored guides were drawn over a font's letter: show that letter faintly behind the strokes. */
  const ghost = (data: StrokeData, x: number, y: number, k: number): GlyphsPrim | null => {
    const g = ghostOf(reg, data);
    return g && {
      type: 'glyphs', fontKey: g.fontKey, scale: g.scale * k, text: '', style: 'fill', color: COLORS.trace, opacity: 0.12,
      glyphs: g.glyphs.map((gl) => ({ gid: gl.gid, x: x + gl.x * k, y: y + gl.y * k })),
    };
  };
  const strokeStrip = (text: string): Block[] => {
    const reg2 = fonts.strokes;
    if (!reg2) return [];
    const box = Math.max(8 * MM, Math.min(13 * MM, (cellMode ? cfg.cellMm : cfg.rowHeightMm) * MM * 0.62));
    const k = box / STROKE_BOX;
    type Cell = { data: NonNullable<ReturnType<StrokeRegistry['get']>>; i: number };
    const rows: Cell[][] = [[]];
    let used = 0;
    // A line of text repeats characters; each one gets a single strip, in first-seen order.
    const seen = new Set<string>();
    for (const ch of text) {
      if (/\s/u.test(ch)) continue;
      if (cfg.mode === 'text') { if (seen.has(ch)) continue; seen.add(ch); }
      const data = reg2.get(ch);
      if (!data) { if (/[\p{L}]/u.test(ch)) missingStrokes.add(ch); continue; }
      const w = data.paths.length * box;
      if (used > 0 && used + w > ix1 - ix0) { rows.push([]); used = 0; }
      for (let i = 0; i < data.paths.length; i++) {
        if (used + box > ix1 - ix0) { rows.push([]); used = 0; }
        rows[rows.length - 1].push({ data, i });
        used += box;
      }
      used += box * 0.35;
    }
    if (!rows[0].length) return [];
    const left = ix0, right = ix1;
    // Right-to-left scripts read the strip from the right, like the line below it.
    const dir = rtl ? -1 : 1;
    return rows.map((row) => ({
      height: box + 4,
      render: (y) => {
        const out: Primitive[] = [];
        let x = rtl ? right - box : left;
        let prev: Cell['data'] | null = null;
        for (const { data, i } of row) {
          if (prev && prev !== data) x += dir * box * 0.35;
          prev = data;
          out.push({ type: 'rect', x, y, w: box, h: box, stroke: COLORS.guideInner, width: 0.4 });
          out.push(line(x + box / 2, y, x + box / 2, y + box, COLORS.guideInner, 0.3, [1, 1.5]), line(x, y + box / 2, x + box, y + box / 2, COLORS.guideInner, 0.3, [1, 1.5]));
          const gh = ghost(data, x, y, k);
          if (gh) out.push(gh);
          for (let j = 0; j < i; j++) out.push({ type: 'path', d: data.paths[j], tx: x, ty: y, scale: k, color: COLORS.strokeDone, width: 0.9 });
          out.push({ type: 'path', d: data.paths[i], tx: x, ty: y, scale: k, color: COLORS.strokeNow, width: 1.3 });
          const st = data.ends[i].start;
          out.push({ type: 'circle', cx: x + st[0] * k, cy: y + st[1] * k, r: 1.3, fill: COLORS.strokeNow });
          // Arrowhead at the end of the stroke shows the writing direction.
          const pts = samplePath(data.segs[i], 8);
          if (pts.length > 2) {
            const [ex, ey] = pts[pts.length - 1], [px, py] = pts[Math.max(0, pts.length - 3)];
            const ang = Math.atan2(ey - py, ex - px), L = 2.4;
            const hx = x + ex * k, hy = y + ey * k;
            for (const da of [2.6, -2.6]) out.push(line(hx, hy, hx + Math.cos(ang + da) * L, hy + Math.sin(ang + da) * L, COLORS.strokeNow, 0.6));
          }
          out.push(...label(String(i + 1), 5.5, x + 1.2, y + 5.5, 'left', COLORS.label));
          x += dir * box;
        }
        return out;
      },
    }));
  };

  /**
   * Romanisation for each wrapped line of a text-mode item, so the reading sits over the line it belongs to.
   * Only when the romanisation comes from the text itself (no typed reading) and every line has one.
   */
  const autoPerLine = (u: ContentUnit, lines: string[]): string[] | null => {
    if (lines.length < 2 || !u.auto || u.reading || u.translit || !a.transliteration || promptOf) return null;
    const out = lines.map((ln) => a.transliteration!.romanize({ text: ln }));
    return out.every((r): r is string => !!r) ? out : null;
  };

  /**
   * Attaches a unit's reading / romanisation / meaning to its practice blocks according to cfg.annotation.
   * `line` describes one wrapped line of a text-mode item: its own romanisation, and whether it continues the item.
   */
  const withAnnotation = (u: ContentUnit, blocks: Block[], line?: { auto: string; cont: boolean }): Block[] => {
    const L = ix0, R = ix1; // render() runs later, after other parts may have moved the grid
    const W = R - L;
    const side = rtl ? R : L, align = rtl ? 'right' as const : 'left' as const;
    if (line?.cont) {
      // A continuation line carries only its own romanisation.
      if (!blocks.length || annMode === 'none' || annMode === 'key') return blocks;
      return attach(blocks, wrapLabel(line.auto, ANN_SIZE, annMode === 'beside' ? reserve - 10 : W), false);
    }
    const strip = showStrokes ? strokeStrip(u.text) : [];
    blocks = [...strip, ...blocks];
    if (promptOf) {
      const p = promptOf(u);
      if (!blocks.length || p === null) return blocks;
      keyItems.push(u);
      const ls = wrapLabel(p, ANN_SIZE + 1.5, W);
      return [{ height: annotationH + 3 + (ls.length - 1) * (LABEL_LEAD + 1.5), render: (y) => labelLines(ls, ANN_SIZE + 1.5, side, y + 10, align, COLORS.ink, LABEL_LEAD + 1.5) }, ...blocks];
    }
    // Dialogue lines always show who speaks, even when readings are hidden or in the key.
    if (u.speaker && blocks.length && (annMode === 'none' || annMode === 'key' || !annText(u))) {
      if (annMode === 'key' && annText(u)) keyItems.push(u);
      return [{ height: annotationH, render: (y) => label(`${u.speaker}:`, ANN_SIZE + 1, side, y + 8, align, COLORS.ink) }, ...blocks];
    }
    const ann = line ? annText({ ...u, auto: line.auto }) : annText(u);
    const txt = u.speaker ? `${u.speaker}:  ${ann}` : ann;
    if (!txt || annMode === 'none' || !blocks.length) return blocks;
    if (annMode === 'key') { keyItems.push(u); return blocks; }
    return attach(blocks, wrapLabel(txt, ANN_SIZE, annMode === 'beside' ? reserve - 10 : W), strip.length > 0);
  };

  /** Puts wrapped annotation lines above, below or beside a stack of practice blocks. */
  const attach = (blocks: Block[], ls: string[], overStrip: boolean): Block[] => {
    if (!ls.length) return blocks;
    const L = ix0, R = ix1;
    const side = rtl ? R : L, align = rtl ? 'right' as const : 'left' as const;
    const extra = (ls.length - 1) * LABEL_LEAD;
    // A little air between the reading and a stroke strip under it.
    const textBlock: Block = { height: annotationH + extra + (overStrip && annMode === 'above' ? 3 * MM / 2 : 0), render: (y) => labelLines(ls, ANN_SIZE, side, y + 8, align) };
    if (annMode === 'above') return [textBlock, ...blocks];
    if (annMode === 'below') return [...blocks, textBlock];
    const [first, ...rest] = blocks;
    const h = Math.max(first.height, ls.length * LABEL_LEAD + 4);
    return [{
      height: h,
      render: (y) => [...first.render(y), ...labelLines(ls, ANN_SIZE, rtl ? L - 8 : R + 8, y + first.height / 2 + 3 - extra / 2, align)],
    }, ...rest];
  };

  const buildBody = (cfg: WorksheetConfig, units: ContentUnit[]) => {
  ix0 = bx0; ix1 = bx1;
  if (cellMode) {
    const g = guide as CellGuideId;
    const maxCell = Math.min(bW, (bodyBottom - margin) * 0.5);
    const c = Math.max(6 * MM, Math.min(cfg.cellMm * MM, maxCell));
    const rowGap = g === 'genko' ? c * 0.3 : 0;
    const cols = Math.max(1, Math.floor(bW / c));
    const gridX = bx0 + (bW - cols * c) / 2;
    ix0 = gridX; ix1 = gridX + cols * c;
    const sBase = (c * cfg.glyphScale) / (a.emBox ? upem : extent);
    const colX = (col: number) => (a.direction === 'rtl' ? gridX + (cols - 1 - col) * c : gridX + col * c);

    const drawGlyphInCell = (gText: string, kind: SlotKind, cx: number, cy: number): Primitive[] => {
      if (kind === 'blank' || !gText.trim()) return [];
      const run = shape(gText);
      let s = sBase;
      const ink = run.ink;
      const w = a.emBox ? run.advance : ink ? ink.xMax - ink.xMin : run.advance;
      if (w * s > c * 0.92) s = (c * 0.92) / w;
      const base = cy + c / 2 + ((met.top + met.bottom) / 2) * s;
      const centre = a.emBox || !ink ? run.advance / 2 : (ink.xMin + ink.xMax) / 2;
      const p = glyphPrim(run, cx + c / 2 - centre * s, base, s, kind, gText);
      return p ? [p] : [];
    };

    /** One row of cells; `slots[col]` holds the grapheme and kind for that column. */
    const cellRow = (slots: ({ text: string; kind: SlotKind } | null)[]): Block => ({
      height: c + rowGap,
      render: (y) => {
        const out: Primitive[] = [];
        for (let col = 0; col < cols; col++) {
          const cx = colX(col);
          out.push(...drawCell(g, cx, y, c));
          const sl = slots[col];
          if (sl) out.push(...drawGlyphInCell(sl.text, sl.kind, cx, y));
        }
        return out;
      },
    });

    if (cfg.mode === 'text') {
      for (const u of units) {
        // Wrap to the grid width, preferring to break after a space so words stay whole.
        const gs = a.cells(u.text);
        const chunks: string[][] = [];
        for (let i = 0; i < gs.length; ) {
          let end = Math.min(gs.length, i + cols);
          if (end < gs.length && gs[end] !== ' ') {
            const sp = gs.slice(i, end).lastIndexOf(' ');
            if (sp > 0) end = i + sp + 1;
          }
          chunks.push(gs.slice(i, end));
          i = end;
          while (gs[i] === ' ') i++;
        }
        const autos = autoPerLine(u, chunks.map((ch) => ch.join('')));
        for (const [ci, chunk] of chunks.entries()) {
          const blocks: Block[] = [];
          const rowsOf = (kind: SlotKind, n: number) => { for (let r = 0; r < n; r++) blocks.push(cellRow(chunk.map((t) => ({ text: t, kind })))); };
          rowsOf('model', Math.min(1, cfg.modelCount));
          rowsOf('dark', cfg.darkTraceCount);
          rowsOf('light', cfg.lightTraceCount);
          rowsOf('blank', Math.max(1, cfg.blankCount));
          const ann = autos ? withAnnotation(u, blocks, { auto: autos[ci], cont: ci > 0 }) : ci === 0 ? withAnnotation(u, blocks) : blocks;
          groups.push({ blocks: ann, gapAfter: c * 0.25 });
        }
      }
    } else {
      for (const u of units) {
        const gs = a.cells(u.text);
        // Very long words are split into column-sized chunks so nothing is cut off.
        const chunks: string[][] = [];
        for (let i = 0; i < gs.length; i += cols) chunks.push(gs.slice(i, i + cols));
        for (const chunk of chunks) {
          const reps = Math.max(1, Math.floor(cols / chunk.length));
          let blocks: Block[] = [];
          for (let r = 0; r < cfg.rowsPerUnit; r++) {
            const slots: ({ text: string; kind: SlotKind } | null)[] = new Array(cols).fill(null);
            for (let k = 0; k < reps; k++) {
              const kind = kindAt(r * reps + k, cfg, false) ?? 'blank';
              chunk.forEach((t, j) => { slots[k * chunk.length + j] = { text: t, kind }; });
            }
            blocks.push(cellRow(slots));
          }
          if (chunk === chunks[0]) blocks = withAnnotation(u, blocks);
          groups.push({ blocks, gapAfter: c * 0.2 });
        }
      }
      if (!units.length) {
        const rows = Math.floor((bodyBottom - margin - 60) / (c + rowGap));
        for (let r = 0; r < rows; r++) groups.push({ blocks: [cellRow([])], gapAfter: 0 });
      }
    }
  } else {
    const g = guide as LineGuideId;
    const rowH = Math.max(6 * MM, Math.min(cfg.rowHeightMm * MM, (bodyBottom - margin) * 0.5));
    const s0 = (rowH * cfg.glyphScale) / extent;
    const baselineIn = (rowTop: number, s: number) => rowTop + (rowH - extent * s) / 2 + met.top * s;
    const gap = cfg.slotGap * rowH;
    const rowSep = rowH * 0.15;

    const lineRow = (render: (rowTop: number, base: number) => Primitive[]): Block => ({
      height: rowH + rowSep,
      render: (y) => {
        const base = baselineIn(y, s0);
        return [...drawLineGuide(g, y, rowH, base, s0), ...render(y, base)];
      },
    });

    if (cfg.mode === 'text') {
      // Measure by ink as well as advance: Nastaliq (and some italic-like forms) overhang their advance box.
      const span = (r: ShapedRun) => ({ l: Math.min(0, r.ink?.xMin ?? 0), r: Math.max(r.advance, r.ink?.xMax ?? 0) });
      const fit = (t: string) => { const e = span(shape(t)); return (e.r - e.l) * s0 <= bW; };
      for (const u of units) {
        // Greedy wrap on word boundaries (ICU, so Thai and Japanese break correctly), then on graphemes.
        const segs = Array.from(new Intl.Segmenter(a.locale, { granularity: 'word' }).segment(u.text), (x) => x.segment);
        const lines: string[] = [];
        let cur = '';
        for (const seg of segs) {
          if (fit(cur + seg)) { cur += seg; continue; }
          if (cur.trim()) lines.push(cur.trim());
          cur = seg;
          if (!fit(cur)) {
            let part = '';
            for (const gr of graphemes(cur, a.locale)) {
              if (fit(part + gr)) part += gr; else { if (part) lines.push(part); part = gr; }
            }
            cur = part;
          }
        }
        if (cur.trim()) lines.push(cur.trim());
        const autos = autoPerLine(u, lines);
        for (const [li, ln] of lines.entries()) {
          const run = shape(ln);
          const e = span(run);
          const ox = a.direction === 'rtl' ? bx1 - e.r * s0 : bx0 - e.l * s0;
          const blocks: Block[] = [];
          const rowsOf = (kind: SlotKind, n: number) => {
            for (let r = 0; r < n; r++) blocks.push(lineRow((_t, base) => { const p = glyphPrim(run, ox, base, s0, kind, ln); return p ? [p] : []; }));
          };
          rowsOf('model', Math.min(1, cfg.modelCount));
          rowsOf('dark', cfg.darkTraceCount);
          rowsOf('light', cfg.lightTraceCount);
          rowsOf('blank', Math.max(1, cfg.blankCount));
          const ann = autos ? withAnnotation(u, blocks, { auto: autos[li], cont: li > 0 }) : li === 0 ? withAnnotation(u, blocks) : blocks;
          groups.push({ blocks: ann, gapAfter: rowH * 0.3 });
        }
      }
    } else {
      for (const u of units) {
        const run = shape(u.text);
        let s = s0;
        const inkL = Math.min(0, run.ink?.xMin ?? 0), inkR = Math.max(run.advance, run.ink?.xMax ?? 0);
        let w = (inkR - inkL) * s;
        if (w > bW) { s = (s * bW) / w; w = bW; }
        const per = Math.max(1, Math.floor((bW + gap) / (w + gap)));
        const blocks: Block[] = [];
        for (let r = 0; r < cfg.rowsPerUnit; r++) {
          blocks.push(lineRow((_t, base) => {
            const out: Primitive[] = [];
            for (let k = 0; k < per; k++) {
              const kind = kindAt(r * per + k, cfg, true);
              if (!kind) break;
              const slotLeft = a.direction === 'rtl' ? bx1 - (k + 1) * w - k * gap : bx0 + k * (w + gap);
              const p = glyphPrim(run, slotLeft - inkL * s, base, s, kind, u.text);
              if (p) out.push(p);
            }
            return out;
          }));
        }
        groups.push({ blocks: withAnnotation(u, blocks), gapAfter: rowH * 0.2 });
      }
      if (!units.length) {
        const rows = Math.floor((bodyBottom - margin - 60) / (rowH + rowSep));
        for (let r = 0; r < rows; r++) groups.push({ blocks: [lineRow(() => [])], gapAfter: 0 });
      }
    }
  }
  };

  // ---------- activities ----------
  /** Puts a part heading in front of the first group that `fn` adds, so it never sits alone at a page end. */
  const part = (title: string | null, fn: () => void) => {
    const from = groups.length;
    fn();
    if (title && groups.length > from) {
      groups[from].blocks.unshift({ height: 22, render: (y) => label(title, 11, rtl ? x1 : x0, y + 14, rtl ? 'right' : 'left', COLORS.ink) });
    }
  };
  const noModel = (c: WorksheetConfig): WorksheetConfig => ({ ...c, modelCount: 0, darkTraceCount: 0, lightTraceCount: 0 });
  const number = new Map(units.map((u, i) => [u, i + 1]));
  const who = (u: ContentUnit) => (u.speaker ? `${u.speaker}:  ` : '');
  const recallPrompt = (u: ContentUnit) => { const t = annText(u); return t ? `${number.get(u)}.  ${who(u)}${t}` : null; };
  const recallPart = (title: string | null) => {
    const prompted = units.filter((u) => annText(u));
    const skipped = units.length - prompted.length;
    if (skipped) warnings.push(`${skipped} of ${units.length} items have no reading or meaning to prompt from, so they are left out of the write-from-memory part. Add them with “text | reading | meaning”.`);
    promptOf = recallPrompt;
    part(title, () => buildBody(noModel(cfg), prompted));
    promptOf = null;
  };

  const recognition = () => {
    const h = cellMode ? Math.max(6 * MM, Math.min(cfg.cellMm * MM, bW / 3)) : Math.max(6 * MM, cfg.rowHeightMm * MM);
    const sBase = (h * cfg.glyphScale) / (a.emBox ? upem : extent);
    for (const u of units) {
      keyItems.push(u);
      const run = shape(u.text);
      const inkL = Math.min(0, run.ink?.xMin ?? 0), inkR = Math.max(run.advance, run.ink?.xMax ?? 0);
      let s = sBase;
      if ((inkR - inkL) * s > bW * 0.45) s = (bW * 0.45) / (inkR - inkL);
      const w = (inkR - inkL) * s;
      const rowH = Math.max(h, 34);
      groups.push({
        gapAfter: 6,
        blocks: [{
          height: rowH + 4,
          render: (y) => {
            const out: Primitive[] = [];
            const base = a.emBox ? y + rowH / 2 + ((met.top + met.bottom) / 2) * s : y + (rowH - extent * s) / 2 + met.top * s;
            const numX = rtl ? x1 : x0;
            out.push(...label(`${number.get(u)}.`, 8, numX, y + 11, rtl ? 'right' : 'left', COLORS.faint));
            const itemLeft = rtl ? x1 - 18 - w : x0 + 18;
            const p = glyphPrim(run, itemLeft - inkL * s, base, s, 'model', u.text);
            if (p) out.push(p);
            const fa = rtl ? x0 : itemLeft + w + 14, fb = rtl ? itemLeft - 14 : x1;
            const fieldY = [y + rowH * 0.45, y + rowH - 2];
            (['Sound', 'Meaning'] as const).forEach((name, i) => {
              out.push(...label(name, 7, fa, fieldY[i] - 2, 'left', COLORS.faint));
              out.push(line(fa + 34, fieldY[i], fb, fieldY[i], COLORS.guide, 0.5));
            });
            out.push(line(x0, y + rowH + 3, x1, y + rowH + 3, COLORS.guideInner, 0.3));
            return out;
          },
        }],
      });
    }
  };

  // ---------- fill the gaps (cloze) ----------
  /** Words blanked in a line: its {marked} targets, or else its longest word so every line tests something. */
  const gapsOf = (u: ContentUnit): string[] => {
    const marked = (u.gaps ?? []).filter((g) => u.text.includes(g));
    if (marked.length) return marked;
    const words = Array.from(new Intl.Segmenter(a.locale, { granularity: 'word' }).segment(u.text))
      .filter((x) => x.isWordLike && !/^\p{N}+$/u.test(x.segment)).map((x) => x.segment);
    if (words.length < 2) return [];
    const longest = words.reduce((best, w) => (graphemes(w, a.locale).length > graphemes(best, a.locale).length ? w : best));
    return [longest];
  };
  const usedGaps = new Map<ContentUnit, string[]>();
  const cloze = () => {
    if (cfg.mode !== 'text') warnings.push('Fill the gaps works on whole lines, so it lays the items out as text.');
    const underscore = shape('_').advance || upem * 0.5;
    // Line guides get an underscore gap a bit wider than the word; cell guides get one empty cell per grapheme.
    const gapFor = (w: string) => (cellMode
      ? '\u3000'.repeat(Math.max(2, a.cells(w).length))
      : '_'.repeat(Math.max(4, Math.ceil((shape(w).advance * 1.3) / underscore))));
    const lines = units.map((u) => {
      const gaps = gapsOf(u);
      usedGaps.set(u, gaps);
      let t = u.text;
      for (const g of gaps) t = t.replace(g, gapFor(g));
      return { ...u, text: t };
    });
    const noGaps = units.filter((u) => !usedGaps.get(u)?.length).length;
    if (noGaps) warnings.push(`${noGaps} of ${units.length} lines have only one word, so nothing is blanked in them. Mark recall words with {braces}.`);
    keyItems.push(...units);
    // Word bank: every blanked word once, shuffled with a fixed seed so the preview and the PDF match.
    const bank = [...new Set(units.flatMap((u) => usedGaps.get(u) ?? []))];
    let seed = bank.join('').length * 7919 + 17;
    for (let i = bank.length - 1; i > 0; i--) { seed = (seed * 1103515245 + 12345) % 2147483648; const j = seed % (i + 1); [bank[i], bank[j]] = [bank[j], bank[i]]; }
    if (bank.length) {
      const size = 13, gapX = 14;
      const rows: string[][] = [[]];
      let used = 0;
      for (const w of bank) {
        const wW = labelWidth(w, size) + gapX;
        if (used + wW > contentW - 16 && rows[rows.length - 1].length) { rows.push([]); used = 0; }
        rows[rows.length - 1].push(w); used += wW;
      }
      const rowH = size * 1.9;
      groups.push({
        gapAfter: 10,
        blocks: [{
          height: 20 + rows.length * rowH + 8,
          render: (y) => {
            const out: Primitive[] = [{ type: 'rect', x: x0, y, w: contentW, h: 14 + rows.length * rowH + 8, stroke: COLORS.guide, width: 0.6 }];
            out.push(...label('Word bank', 8, rtl ? x1 - 8 : x0 + 8, y + 11, rtl ? 'right' : 'left', COLORS.label));
            rows.forEach((row, r) => {
              let x = rtl ? x1 - 8 : x0 + 8;
              const base = y + 14 + r * rowH + size * 1.2;
              for (const w of row) {
                const wW = labelWidth(w, size);
                out.push(...label(w, size, x, base, rtl ? 'right' : 'left', COLORS.ink));
                x += rtl ? -(wW + gapX) : wW + gapX;
              }
            });
            return out;
          },
        }],
      });
    }
    const byLine = new Map(lines.map((l, i) => [l, units[i]]));
    promptOf = (l) => { const u = byLine.get(l)!; return `${number.get(u)}.  ${who(u)}${u.meaning ?? ''}`.trimEnd(); };
    buildBody({ ...cfg, mode: 'text', modelCount: 1, darkTraceCount: 0, lightTraceCount: 0, blankCount: Math.max(1, cfg.blankCount) }, lines);
    promptOf = null;
    // The prompts registered the blanked copies; the key lists the full lines instead.
    keyItems.splice(units.length);
  };

  switch (cfg.activity ?? 'trace') {
    case 'trace':
      showStrokes = !!cfg.strokeOrder;
      buildBody(cfg, units);
      break;
    case 'recall':
      recallPart(null);
      break;
    case 'dictation':
      promptOf = (u) => `${number.get(u)}.  ${who(u)}`.trimEnd();
      buildBody(noModel(cfg), units);
      promptOf = null;
      break;
    case 'recognition':
      recognition();
      break;
    case 'cloze':
      cloze();
      break;
    case 'progressive':
      showStrokes = !!cfg.strokeOrder;
      part('1 · Trace', () => buildBody(cfg, units));
      showStrokes = false;
      part('2 · Copy', () => buildBody({ ...cfg, modelCount: 1, darkTraceCount: 0, lightTraceCount: 0 }, units));
      recallPart('3 · Write from memory');
      break;
  }
  if (cfg.strokeOrder && missingStrokes.size) {
    warnings.push(`No stroke-order guide for: ${[...missingStrokes].slice(0, 20).join(' ')}. These are shown without a stroke-order strip.`);
  }

  // ---------- header ----------
  const modeName = { character: 'Characters', word: 'Words', text: 'Text' }[cfg.mode];
  const act = cfg.activity && cfg.activity !== 'trace' ? ` · ${ACTIVITY_NAMES[cfg.activity]}` : '';
  const title = cfg.title.trim() || `${a.name} · ${modeName}${act}`;
  const headerBlocks: Block[] = [];
  if (cfg.header === 'title' || cfg.header === 'both') {
    headerBlocks.push({ height: 24, render: (y) => label(title, 15, x0, y + 16, 'left', COLORS.ink) });
  }
  if (cfg.header === 'fields' || cfg.header === 'both') {
    headerBlocks.push({
      height: 24,
      render: (y) => {
        const out: Primitive[] = [];
        const base = y + 15;
        const fields: [string, number][] = [['Name', 0.46], ['Date', 0.27], ['Class', 0.27]];
        let fx = x0;
        for (const [name, share] of fields) {
          const fw = contentW * share;
          const lab = label(name, 9, fx, base, 'left');
          out.push(...lab);
          const labW = (reg.shape(uiFont, name, { direction: 'ltr' }).advance * 9) / reg.upem(uiFont);
          out.push(line(fx + labW + 2, base + 2, fx + fw - 10, base + 2, COLORS.faint, 0.5));
          fx += fw;
        }
        return out;
      },
    });
  }

  // ---------- pagination ----------
  const pages: PageModel[] = [];
  let page: PageModel | null = null;
  let y = 0;
  const newPage = () => {
    page = { width: W, height: H, items: [] };
    pages.push(page);
    y = margin;
    if (pages.length === 1) {
      for (const b of headerBlocks) { page.items.push(...b.render(y)); y += b.height; }
      if (headerBlocks.length) y += 6;
    }
  };
  newPage();
  const room = () => bodyBottom - y;
  for (const grp of groups) {
    const total = grp.blocks.reduce((acc, b) => acc + b.height, 0);
    const fullPage = bodyBottom - margin;
    if (total > room() && total <= fullPage && y > margin + 1) newPage();
    for (const b of grp.blocks) {
      if (b.height > room() && y > margin + 1) newPage();
      page!.items.push(...b.render(y));
      y += b.height;
    }
    y += grp.gapAfter;
  }

  // ---------- answer key ----------
  if (keyItems.length) {
    newPage();
    page!.items.push(...label('Answer key', 15, x0, y + 16, 'left', COLORS.ink));
    y += 30;
    const rowH = 24;
    keyItems.forEach((u, i) => {
      if (rowH > room()) newPage();
      const base = y + 16;
      const kn = cfg.activity && cfg.activity !== 'trace' ? number.get(u) ?? i + 1 : i + 1;
      page!.items.push(...label(`${kn}.`, 8, x0, base, 'left', COLORS.faint));
      const gapList = usedGaps.get(u)?.length ? `[${usedGaps.get(u)!.join(', ')}]` : '';
      const info = [gapList, u.speaker && `${u.speaker}:`, u.reading, u.translit, u.auto, u.meaning].filter(Boolean).join('  ·  ');
      if (rtl) {
        page!.items.push(...label(u.text, 13, x1, base, 'right', COLORS.ink));
        page!.items.push(...label(info, 9, x0 + 20, base, 'left'));
      } else {
        page!.items.push(...label(u.text, 13, x0 + 20, base, 'left', COLORS.ink));
        page!.items.push(...label(info, 9, x0 + contentW * 0.4, base, 'left'));
      }
      page!.items.push(line(x0, y + rowH - 2, x1, y + rowH - 2, COLORS.guideInner, 0.4));
      y += rowH;
    });
  }

  const translitNote = a.transliteration && units.some((u) => u.auto) && annMode !== 'none'
    ? `Romanisation: ${a.transliteration.name} (automatic)` : '';
  if (translitNote) pages.forEach((p) => p.items.push(...label(translitNote, 7, W / 2, H - margin + 4, 'center', COLORS.faint)));

  if (cfg.pageNumbers) {
    pages.forEach((p, i) => {
      const base = H - margin + 4;
      p.items.push(...label('Script Studio', 7, x0, base, 'left', COLORS.faint));
      p.items.push(...label(`${i + 1} / ${pages.length}`, 8, x1, base, 'right', COLORS.label));
    });
  }

  return { pages, title, warnings, guide };
}

/** Grapheme count helper exposed for tests. */
export const _internals = { kindAt, wordSegments };
