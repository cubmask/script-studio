// Renders a PageModel to SVG for the live preview and for printing from the browser.
import type { PageModel } from './types';
import { onWhite } from './color';
import type { FontRegistry } from './fonts';

const fontIds = new Map<string, string>();
const fid = (k: string) => { let v = fontIds.get(k); if (!v) { v = `f${fontIds.size}`; fontIds.set(k, v); } return v; };
const n = (x: number) => (Math.round(x * 100) / 100).toString();
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function pageToSvg(page: PageModel, reg: FontRegistry, opts: { className?: string; label?: string } = {}): string {
  const defs = new Map<string, string>();
  const body: string[] = [];
  body.push(`<rect x="0" y="0" width="${n(page.width)}" height="${n(page.height)}" fill="#ffffff"/>`);
  for (const it of page.items) {
    if (it.type === 'line') {
      body.push(`<line x1="${n(it.x1)}" y1="${n(it.y1)}" x2="${n(it.x2)}" y2="${n(it.y2)}" stroke="${it.color}" stroke-width="${n(it.width)}"${it.dash ? ` stroke-dasharray="${it.dash.join(' ')}"` : ''}/>`);
    } else if (it.type === 'rect') {
      body.push(`<rect x="${n(it.x)}" y="${n(it.y)}" width="${n(it.w)}" height="${n(it.h)}" fill="${it.fill ?? 'none'}"${it.stroke ? ` stroke="${it.stroke}" stroke-width="${n(it.width ?? 0.5)}"` : ''}${it.dash ? ` stroke-dasharray="${it.dash.join(' ')}"` : ''}/>`);
    } else if (it.type === 'path') {
      body.push(`<path d="${it.d}" transform="translate(${n(it.tx)} ${n(it.ty)}) scale(${it.scale.toPrecision(5)})" fill="none" stroke="${it.color}" stroke-width="${(it.width / it.scale).toPrecision(4)}" stroke-linecap="round" stroke-linejoin="round"${it.opacity !== undefined && it.opacity < 1 ? ` stroke-opacity="${it.opacity}"` : ''}${it.dash ? ` stroke-dasharray="${it.dash.map((v) => (v / it.scale).toPrecision(3)).join(' ')}"` : ''}/>`);
    } else if (it.type === 'circle') {
      body.push(`<circle cx="${n(it.cx)}" cy="${n(it.cy)}" r="${n(it.r)}" fill="${it.fill}"/>`);
    } else {
      const paint = it.style === 'fill'
        ? `fill="${onWhite(it.color, it.opacity)}"`
        : `fill="none" stroke="${onWhite(it.color, it.opacity)}" stroke-width="0.5" vector-effect="non-scaling-stroke"${it.style === 'dotted' ? ' stroke-dasharray="0.6 1.2" stroke-linecap="round"' : ''}`;
      const uses: string[] = [];
      for (const g of it.glyphs) {
        const id = `${fid(it.fontKey)}g${g.gid}`;
        if (!defs.has(id)) defs.set(id, `<path id="${id}" d="${reg.glyphPath(it.fontKey, g.gid)}"/>`);
        uses.push(`<use href="#${id}" transform="translate(${n(g.x)} ${n(g.y)}) scale(${it.scale.toPrecision(5)} ${(-it.scale).toPrecision(5)})"/>`);
      }
      body.push(`<g ${paint}${it.text ? ` data-text="${esc(it.text)}"` : ''}>${uses.join('')}</g>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(page.width)} ${n(page.height)}" width="${n(page.width)}pt" height="${n(page.height)}pt"${opts.className ? ` class="${opts.className}"` : ''} role="img"${opts.label ? ` aria-label="${esc(opts.label)}"` : ''}><defs>${[...defs.values()].join('')}</defs>${body.join('')}</svg>`;
}
