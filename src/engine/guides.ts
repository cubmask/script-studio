// Writing guides for scripts that KanjiVG does not cover: hand-authored stroke data, one file per script.
//
// File format (public/strokes/guides/<script>.txt), one entry per line:
//   ב: M30 30 L70 30 | M70 30 L70 80        strokes in writing order, separated by |, in a 109 x 109 box
//   ਆ = ਅ + ਾ@22,0                           built from other entries; @dx,dy[,scale[,yscale]] moves (and scales) a part
//   # comment
// Paths are SVG path data (M L H V C S Q T, absolute or relative), drawn along the centre of each stroke,
// from where the pen goes down to where it lifts.
import { parsePath, segsToD } from './svgpath';

export type GuideTable = Record<string, string[]>;

/** Moves and scales a path: x' = x * kx + dx, y' = y * ky + dy. */
export const movePath = (d: string, dx: number, dy: number, kx: number, ky = kx) =>
  segsToD(parsePath(d).map((s) => {
    const X = (x: number) => x * kx + dx, Y = (y: number) => y * ky + dy;
    if (s.c === 'Z') return s;
    if (s.c === 'C') return { c: 'C', x1: X(s.x1), y1: Y(s.y1), x2: X(s.x2), y2: Y(s.y2), x: X(s.x), y: Y(s.y) };
    return { c: s.c, x: X(s.x), y: Y(s.y) };
  }));

export function parseGuideFile(src: string): GuideTable {
  const table: GuideTable = {};
  const composites: [string, string][] = [];
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = /^(\S+?)\s*([:=])\s*(.*)$/u.exec(line);
    if (!m) continue;
    const [, ch, op, rest] = m;
    if (op === ':') table[ch] = rest.split('|').map((p) => segsToD(parsePath(p.trim()))).filter(Boolean);
    else composites.push([ch, rest]);
  }
  // Composites may refer to other composites, so resolve until nothing changes.
  for (let pass = 0; pass < 4 && composites.length; pass++) {
    for (let i = composites.length - 1; i >= 0; i--) {
      const [ch, rest] = composites[i];
      const parts = rest.split('+').map((p) => p.trim());
      const out: string[] = [];
      let ok = true;
      for (const p of parts) {
        const pm = /^(.+?)(?:@(-?[\d.]+),(-?[\d.]+)(?:,([\d.]+))?(?:,([\d.]+))?)?$/u.exec(p)!;
        const src2 = table[pm[1]];
        if (!src2) { ok = false; break; }
        const dx = Number(pm[2] ?? 0), dy = Number(pm[3] ?? 0), k = Number(pm[4] ?? 1), ky = Number(pm[5] ?? k);
        out.push(...(dx || dy || k !== 1 || ky !== k ? src2.map((d) => movePath(d, dx, dy, k, ky)) : src2));
      }
      if (ok) { table[ch] = out; composites.splice(i, 1); }
    }
  }
  return table;
}

/** A script whose writing guide is authored here, and the font its strokes were drawn over. */
export interface GuideScript {
  id: string;
  /** Characters that belong to this guide. */
  test: RegExp;
  /** The strokes were drawn over this font's letters, fitted to the box by `sample` (see ghostFrame). */
  font?: string;
  sample?: string;
}
export const GUIDE_SCRIPTS: GuideScript[] = [
  { id: 'hebr', test: /\p{Script=Hebrew}/u, font: 'NotoSansHebrew.ttf', sample: 'לקב' },
  { id: 'arab', test: /\p{Script=Arabic}/u, font: 'NotoNaskhArabic.ttf', sample: 'الجن' },
  { id: 'grek', test: /\p{Script=Greek}/u, font: 'NotoSans.ttf', sample: 'ΑβγΘ' },
  { id: 'cyrl', test: /\p{Script=Cyrillic}/u, font: 'NotoSans.ttf', sample: 'ΑβγΘ' },
  { id: 'thai', test: /\p{Script=Thai}/u, font: 'NotoSansThaiLooped.ttf', sample: 'ปญฎ' },
  { id: 'deva', test: /\p{Script=Devanagari}/u, font: 'NotoSansDevanagari.ttf', sample: 'कईकु' },
  { id: 'guru', test: /\p{Script=Gurmukhi}/u, font: 'NotoSansGurmukhi.ttf', sample: 'ਕਈਕੁ' },
  { id: 'ethi', test: /\p{Script=Ethiopic}/u, font: 'NotoSansEthiopic.ttf', sample: 'ሀለመ' },
  // Hangul is built from geometric jamo strokes, so there is no font underneath.
  { id: 'hang', test: /\p{Script=Hangul}/u },
];
export const guideScriptOf = (ch: string) => GUIDE_SCRIPTS.find((g) => g.test.test(ch));

// ---------- Hangul: syllables are built from their jamo ----------
const L_JAMO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const V_JAMO = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const T_JAMO = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const HORIZONTAL = 'ㅗㅛㅜㅠㅡ', MIXED = 'ㅘㅙㅚㅝㅞㅟㅢ';
type Box = [number, number, number, number]; // x0, y0, x1, y1 inside the 109 box
const fit = (paths: string[], [x0, y0, x1, y1]: Box) => paths.map((d) => movePath(d, x0, y0, (x1 - x0) / 109, (y1 - y0) / 109));

/** Strokes for a precomposed Hangul syllable, with each jamo fitted to its place in the block. */
export function composeHangul(table: GuideTable, ch: string): string[] | null {
  const s = ch.codePointAt(0)! - 0xac00;
  if (s < 0 || s > 11171) return null;
  const l = L_JAMO[Math.floor(s / 588)], v = V_JAMO[Math.floor((s % 588) / 28)], t = T_JAMO[s % 28];
  const L = table[l], V = table[v], T = t ? table[t] : [];
  if (!L || !V || !T) return null;
  const fin = !!t;
  let lb: Box, vb: Box;
  if (HORIZONTAL.includes(v)) { lb = fin ? [18, 2, 90, 42] : [16, 4, 92, 54]; vb = fin ? [0, 26, 109, 76] : [0, 36, 109, 104]; }
  else if (MIXED.includes(v)) { lb = fin ? [6, 2, 60, 30] : [6, 4, 62, 42]; vb = fin ? [0, 0, 109, 70] : [0, 0, 109, 109]; }
  else { lb = fin ? [6, 6, 56, 56] : [6, 14, 58, 96]; vb = fin ? [44, 0, 104, 64] : [46, 4, 106, 106]; }
  return [...fit(L, lb), ...fit(V, vb), ...(fin ? fit(T, [16, 64, 94, 106]) : [])];
}
