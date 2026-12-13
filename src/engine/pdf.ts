// Vector PDF export. Every glyph is drawn from its HarfBuzz-shaped outline as a reusable
// Form XObject, so complex-script shaping is exactly what the preview shows, nothing is
// rasterised, and repeated characters cost almost nothing in file size.
import { PDFDocument, PDFName, PDFRef, PDFDict } from 'pdf-lib';
import type { DocumentModel } from './types';
import type { FontRegistry } from './fonts';

const n = (x: number) => { const r = Math.round(x * 1000) / 1000; return Object.is(r, -0) ? '0' : r.toString(); };
function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}
const rgbOp = (hex: string, op: 'rg' | 'RG') => `${rgb(hex).map(n).join(' ')} ${op}`;

/** Converts HarfBuzz SVG path data (absolute M/L/Q/C/Z) into PDF path operators. */
export function svgPathToPdf(d: string): string {
  const out: string[] = [];
  let cx = 0, cy = 0, sx = 0, sy = 0;
  const re = /([MLQCZ])([^MLQCZ]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d))) {
    const v = m[2].trim() ? m[2].trim().split(/[\s,]+/).map(Number) : [];
    switch (m[1]) {
      case 'M': cx = sx = v[0]; cy = sy = v[1]; out.push(`${n(cx)} ${n(cy)} m`); break;
      case 'L': cx = v[0]; cy = v[1]; out.push(`${n(cx)} ${n(cy)} l`); break;
      case 'Q': {
        const [qx, qy, x, y] = v;
        const c1x = cx + (2 / 3) * (qx - cx), c1y = cy + (2 / 3) * (qy - cy);
        const c2x = x + (2 / 3) * (qx - x), c2y = y + (2 / 3) * (qy - y);
        out.push(`${n(c1x)} ${n(c1y)} ${n(c2x)} ${n(c2y)} ${n(x)} ${n(y)} c`); cx = x; cy = y; break;
      }
      case 'C': out.push(`${v.slice(0, 6).map(n).join(' ')} c`); cx = v[4]; cy = v[5]; break;
      case 'Z': out.push('h'); cx = sx; cy = sy; break;
    }
  }
  return out.join('\n');
}

export async function documentToPdf(model: DocumentModel, reg: FontRegistry): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(model.title);
  doc.setCreator('Script Studio');
  doc.setProducer('Script Studio (HarfBuzz shaping, pdf-lib)');
  const ctx = doc.context;
  const xobjs = new Map<string, { name: string; ref: PDFRef } | null>();
  const gstates = new Map<string, { name: string; ref: PDFRef }>();

  const glyphXObject = (fontKey: string, gid: number, paint: 'f' | 'S') => {
    const key = `${fontKey}#${gid}#${paint}`;
    if (xobjs.has(key)) return xobjs.get(key)!;
    const ink = reg.glyphInk(fontKey, gid);
    if (!ink) { xobjs.set(key, null); return null; }
    const pad = reg.upem(fontKey) * 0.05;
    const ops = svgPathToPdf(reg.glyphPath(fontKey, gid)) + `\n${paint}`;
    const stream = ctx.flateStream(ops, {
      Type: 'XObject', Subtype: 'Form',
      BBox: [ink.xMin - pad, ink.yMin - pad, ink.xMax + pad, ink.yMax + pad],
    });
    const entry = { name: `G${xobjs.size}`, ref: ctx.register(stream) };
    xobjs.set(key, entry);
    return entry;
  };
  const gstate = (opacity: number) => {
    const key = opacity.toFixed(3);
    let g = gstates.get(key);
    if (!g) {
      g = { name: `GS${gstates.size}`, ref: ctx.register(ctx.obj({ Type: 'ExtGState', ca: opacity, CA: opacity })) };
      gstates.set(key, g);
    }
    return g;
  };

  for (const pm of model.pages) {
    const page = doc.addPage([pm.width, pm.height]);
    const used = new Map<string, PDFRef>();
    const usedGs = new Map<string, PDFRef>();
    const ops: string[] = [`1 0 0 -1 0 ${n(pm.height)} cm`, '1 J 1 j'];
    for (const it of pm.items) {
      if (it.type === 'line') {
        ops.push(`${rgbOp(it.color, 'RG')} ${n(it.width)} w [${(it.dash ?? []).map(n).join(' ')}] 0 d ${n(it.x1)} ${n(it.y1)} m ${n(it.x2)} ${n(it.y2)} l S`);
      } else if (it.type === 'rect') {
        const parts = [`${n(it.x)} ${n(it.y)} ${n(it.w)} ${n(it.h)} re`];
        if (it.fill && it.stroke) ops.push(`${rgbOp(it.fill, 'rg')} ${rgbOp(it.stroke, 'RG')} ${n(it.width ?? 0.5)} w [] 0 d ${parts[0]} B`);
        else if (it.fill) ops.push(`${rgbOp(it.fill, 'rg')} ${parts[0]} f`);
        else if (it.stroke) ops.push(`${rgbOp(it.stroke, 'RG')} ${n(it.width ?? 0.5)} w [${(it.dash ?? []).map(n).join(' ')}] 0 d ${parts[0]} S`);
      } else if (it.type === 'path') {
        const gs = it.opacity !== undefined && it.opacity < 1 ? gstate(it.opacity) : null;
        if (gs) usedGs.set(gs.name, gs.ref);
        const dash = it.dash ? `[${it.dash.map((v) => n(v / it.scale)).join(' ')}] 0 d` : '[] 0 d';
        ops.push(`q${gs ? ` /${gs.name} gs` : ''} ${rgbOp(it.color, 'RG')} ${it.scale.toPrecision(6)} 0 0 ${it.scale.toPrecision(6)} ${n(it.tx)} ${n(it.ty)} cm ${(it.width / it.scale).toPrecision(4)} w ${dash}\n${svgPathToPdf(it.d)}\nS Q`);
      } else if (it.type === 'circle') {
        const k = 0.5523 * it.r, { cx, cy, r } = it;
        ops.push(`${rgbOp(it.fill, 'rg')} ${n(cx + r)} ${n(cy)} m ${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)} c ${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)} c ${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)} c ${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)} c f`);
      } else {
        const paint = it.style === 'fill' ? 'f' : 'S';
        const gs = it.opacity < 1 ? gstate(it.opacity) : null;
        if (gs) usedGs.set(gs.name, gs.ref);
        const lw = 0.5 / it.scale;
        const dash = it.style === 'dotted' ? `[${n(0.6 / it.scale)} ${n(1.2 / it.scale)}] 0 d` : '[] 0 d';
        ops.push('q');
        if (gs) ops.push(`/${gs.name} gs`);
        ops.push(paint === 'f' ? rgbOp(it.color, 'rg') : rgbOp(it.color, 'RG'));
        for (const g of it.glyphs) {
          const xo = glyphXObject(it.fontKey, g.gid, paint);
          if (!xo) continue;
          used.set(xo.name, xo.ref);
          ops.push(`q ${it.scale.toPrecision(6)} 0 0 ${(-it.scale).toPrecision(6)} ${n(g.x)} ${n(g.y)} cm${paint === 'S' ? ` ${n(lw)} w ${dash}` : ''} /${xo.name} Do Q`);
        }
        ops.push('Q');
      }
    }
    const { XObject, ExtGState } = page.node.normalizedEntries() as unknown as { XObject: PDFDict; ExtGState: PDFDict };
    for (const [name, ref] of used) XObject.set(PDFName.of(name), ref);
    for (const [name, ref] of usedGs) ExtGState.set(PDFName.of(name), ref);
    page.node.addContentStream(ctx.register(ctx.flateStream(ops.join('\n'))));
  }
  return doc.save({ useObjectStreams: true });
}
