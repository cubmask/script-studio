// Checks handwritten strokes against verified stroke data for ORDER, COUNT and DIRECTION only.
// It compares where each stroke starts and ends; it does not recognise handwriting or judge shape.
import type { StrokeData } from '../engine/strokes';

export type Pt = [number, number];
export interface StrokeVerdict { index: number; ok: boolean; issue?: 'direction' | 'position' | 'order' | 'missing' | 'extra'; expected?: number; reversed?: boolean }

/** Tolerance in KanjiVG units (the box is 109 wide): generous, because hand-drawn strokes vary. */
const TOL = 30;
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function compareStroke(ref: { start: Pt; end: Pt }, user: Pt[]): { ok: boolean; issue?: 'direction' | 'position' } {
  if (user.length < 2) return { ok: false, issue: 'position' };
  const us = user[0], ue = user[user.length - 1];
  const rv = [ref.end[0] - ref.start[0], ref.end[1] - ref.start[1]], uv = [ue[0] - us[0], ue[1] - us[1]];
  const rl = Math.hypot(rv[0], rv[1]) || 1, ul = Math.hypot(uv[0], uv[1]) || 1;
  const cos = (rv[0] * uv[0] + rv[1] * uv[1]) / (rl * ul);
  const near = dist(us, ref.start) <= TOL && dist(ue, ref.end) <= TOL;
  if (near && (cos > 0.3 || rl < 12)) return { ok: true };
  const reversed = dist(us, ref.end) <= TOL && dist(ue, ref.start) <= TOL;
  if (reversed || (cos < -0.3 && rl >= 12)) return { ok: false, issue: 'direction' };
  return { ok: false, issue: 'position' };
}

export function checkStrokes(data: StrokeData, user: Pt[][]): StrokeVerdict[] {
  const out: StrokeVerdict[] = [];
  user.forEach((stroke, i) => {
    if (i >= data.ends.length) { out.push({ index: i, ok: false, issue: 'extra' }); return; }
    const r = compareStroke(data.ends[i], stroke);
    if (r.ok) { out.push({ index: i, ok: true }); return; }
    const other = data.ends.findIndex((e, j) => j !== i && compareStroke(e, stroke).ok);
    if (other >= 0) { out.push({ index: i, ok: false, issue: 'order', expected: other }); return; }
    // Not this stroke, and another stroke drawn backwards: report both problems.
    const backwards = r.issue === 'position' ? data.ends.findIndex((e, j) => j !== i && compareStroke(e, stroke).issue === 'direction') : -1;
    out.push(backwards >= 0 ? { index: i, ok: false, issue: 'order', expected: backwards, reversed: true } : { index: i, ok: false, issue: r.issue });
  });
  if (user.length < data.ends.length) out.push({ index: user.length, ok: false, issue: 'missing' });
  return out;
}

export const VERDICT_TEXT: Record<NonNullable<StrokeVerdict['issue']>, string> = {
  direction: 'drawn in the opposite direction',
  position: 'starts or ends far from where this stroke goes',
  order: 'looks like a different stroke: check the order',
  missing: 'strokes still to write',
  extra: 'more strokes than this character has',
};
