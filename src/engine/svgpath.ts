// Minimal SVG path normaliser for stroke data: any of M L H V C S Q T Z (absolute or relative)
// becomes absolute M / L / C / Z, which both renderers draw directly. Arcs are not used by KanjiVG.

export type Seg = { c: 'M' | 'L'; x: number; y: number } | { c: 'C'; x1: number; y1: number; x2: number; y2: number; x: number; y: number } | { c: 'Z' };

export function parsePath(d: string): Seg[] {
  const out: Seg[] = [];
  const toks = d.match(/[MmLlHhVvCcSsQqTtZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
  let i = 0, cmd = '';
  let x = 0, y = 0, sx = 0, sy = 0;
  let lastC: [number, number] | null = null; // last cubic control point, for S
  let lastQ: [number, number] | null = null; // last quadratic control point, for T
  const num = () => Number(toks[i++]);
  const cubic = (x1: number, y1: number, x2: number, y2: number, ex: number, ey: number) => {
    out.push({ c: 'C', x1, y1, x2, y2, x: ex, y: ey }); lastC = [x2, y2]; x = ex; y = ey;
  };
  const quad = (qx: number, qy: number, ex: number, ey: number) => {
    cubic(x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey);
    lastQ = [qx, qy]; lastC = null;
  };
  while (i < toks.length) {
    if (/^[A-Za-z]$/.test(toks[i])) cmd = toks[i++];
    else if (!cmd) { i++; continue; }
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    const C = cmd.toUpperCase();
    if (C !== 'C' && C !== 'S') lastC = null;
    if (C !== 'Q' && C !== 'T') lastQ = null;
    switch (C) {
      case 'M': { x = ox + num(); y = oy + num(); sx = x; sy = y; out.push({ c: 'M', x, y }); cmd = rel ? 'l' : 'L'; break; }
      case 'L': { x = ox + num(); y = oy + num(); out.push({ c: 'L', x, y }); break; }
      case 'H': { x = ox + num(); out.push({ c: 'L', x, y }); break; }
      case 'V': { y = (rel ? y : 0) + num(); out.push({ c: 'L', x, y }); break; }
      case 'C': { const a = [num(), num(), num(), num(), num(), num()]; cubic(ox + a[0], oy + a[1], ox + a[2], oy + a[3], ox + a[4], oy + a[5]); break; }
      case 'S': {
        const a = [num(), num(), num(), num()];
        const [rx, ry] = lastC ? [2 * x - lastC[0], 2 * y - lastC[1]] : [x, y];
        cubic(rx, ry, ox + a[0], oy + a[1], ox + a[2], oy + a[3]); break;
      }
      case 'Q': { const a = [num(), num(), num(), num()]; quad(ox + a[0], oy + a[1], ox + a[2], oy + a[3]); break; }
      case 'T': { const a = [num(), num()]; const [qx, qy] = lastQ ? [2 * x - lastQ[0], 2 * y - lastQ[1]] : [x, y]; quad(qx, qy, ox + a[0], oy + a[1]); break; }
      case 'Z': { out.push({ c: 'Z' }); x = sx; y = sy; break; }
      default: i++;
    }
  }
  return out;
}

/** A polyline (M/L only) as a smooth curve through the same points; real corners, such as the turn in 口, stay sharp. */
export function smoothPolyline(segs: Seg[]): Seg[] {
  const p = segs.filter((s): s is Extract<Seg, { c: 'M' | 'L' }> => s.c === 'M' || s.c === 'L').map((s) => [s.x, s.y] as const);
  if (p.length < 3 || p.length !== segs.length) return segs;
  // Tangent at each point: along its neighbours, or none at the ends and at corners of more than about 50 degrees.
  const tan = p.map(([x, y], i) => {
    if (i === 0 || i === p.length - 1) return null;
    const a = [x - p[i - 1][0], y - p[i - 1][1]], b = [p[i + 1][0] - x, p[i + 1][1] - y];
    const la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]);
    if (!la || !lb || (a[0] * b[0] + a[1] * b[1]) / (la * lb) < 0.64) return null;
    const t = [a[0] / la + b[0] / lb, a[1] / la + b[1] / lb], lt = Math.hypot(t[0], t[1]);
    return [t[0] / lt, t[1] / lt];
  });
  const out: Seg[] = [{ c: 'M', x: p[0][0], y: p[0][1] }];
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1], [x, y] = p[i], h = Math.hypot(x - x0, y - y0) / 3;
    const chord = h ? [(x - x0) / (3 * h), (y - y0) / (3 * h)] : [0, 0];
    const t0 = tan[i - 1] ?? chord, t1 = tan[i] ?? chord;
    out.push({ c: 'C', x1: x0 + t0[0] * h, y1: y0 + t0[1] * h, x2: x - t1[0] * h, y2: y - t1[1] * h, x, y });
  }
  return out;
}

const f = (v: number) => (Math.round(v * 100) / 100).toString();
export function segsToD(segs: Seg[]): string {
  return segs.map((s) => (s.c === 'Z' ? 'Z' : s.c === 'C' ? `C${f(s.x1)} ${f(s.y1)} ${f(s.x2)} ${f(s.y2)} ${f(s.x)} ${f(s.y)}` : `${s.c}${f(s.x)} ${f(s.y)}`)).join('');
}
export const normalizePath = (d: string) => segsToD(parsePath(d));

/** Points along the path (cubics flattened), for direction checks and canvas comparison. */
export function samplePath(segs: Seg[], perCurve = 12): [number, number][] {
  const pts: [number, number][] = [];
  let x = 0, y = 0;
  for (const s of segs) {
    if (s.c === 'M' || s.c === 'L') { x = s.x; y = s.y; pts.push([x, y]); }
    else if (s.c === 'C') {
      for (let k = 1; k <= perCurve; k++) {
        const t = k / perCurve, u = 1 - t;
        pts.push([u * u * u * x + 3 * u * u * t * s.x1 + 3 * u * t * t * s.x2 + t * t * t * s.x, u * u * u * y + 3 * u * u * t * s.y1 + 3 * u * t * t * s.y2 + t * t * t * s.y]);
      }
      x = s.x; y = s.y;
    }
  }
  return pts;
}
