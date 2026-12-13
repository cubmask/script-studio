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
