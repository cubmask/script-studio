// Browser-side wiring: font loading over HTTP (same origin only) and local persistence.
import { FontRegistry } from '../engine/fonts';

const base = import.meta.env.BASE_URL;
export const fontFamilyFor = (file: string) => `ss-${file.replace(/\W+/g, '-')}`;

export const registry = new FontRegistry(async (file) => {
  const res = await fetch(`${base}fonts/${file}`);
  if (!res.ok) throw new Error(`Could not load font ${file} (${res.status})`);
  const buf = await res.arrayBuffer();
  // Also expose the font to CSS so the text box shows exactly the worksheet font.
  try {
    const face = new FontFace(fontFamilyFor(file), buf.slice(0));
    await face.load();
    document.fonts.add(face);
  } catch { /* the editor falls back to system fonts; worksheets are unaffected */ }
  return buf;
});

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch { return fallback; }
}
export function saveJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or disabled */ }
}

/** Saves text as a file on the user's device. CSV gets a UTF-8 BOM so spreadsheet apps read native script; Anki files don't (its #headers must start the file). */
export function downloadText(filename: string, text: string, mime = 'text/csv', withBom = mime === 'text/csv') {
  const bom = withBom ? '\uFEFF' : '';
  const url = URL.createObjectURL(new Blob([bom + text], { type: `${mime};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// Stroke-order data (one bundled set per language that has one, authored guides per script), fetched from this site only when stroke order is used.
import { StrokeRegistry } from '../engine/strokes';
import type { LanguageAdapter } from '../languages/types';
const strokeRegistry = (set: 'ja' | 'zh') => new StrokeRegistry(async (block) => {
  const res = await fetch(`${base}strokes/${set}/${block}.json`);
  return res.ok ? res.json() : null;
}, async (id) => {
  const res = await fetch(`${base}strokes/guides/${id}.txt`);
  return res.ok ? res.text() : null;
}, set === 'zh' ? 'hanzi' : 'kanjivg');
const strokeSets = { ja: strokeRegistry('ja'), zh: strokeRegistry('zh') };
export const strokesFor = (adapter: LanguageAdapter) => strokeSets[adapter.strokeSet?.id ?? 'ja'];
