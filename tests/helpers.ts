import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FontRegistry } from '../src/engine/fonts';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const fontDir = path.join(root, 'public', 'fonts');
export const registry = () => new FontRegistry(async (f) => fs.readFileSync(path.join(fontDir, f)));
import { StrokeRegistry } from '../src/engine/strokes';
export const strokeDir = path.join(root, 'public', 'strokes', 'ja');
export const guideDir = path.join(root, 'public', 'strokes', 'guides');
export const strokes = (set: 'ja' | 'zh' = 'ja') => new StrokeRegistry(async (b) => {
  const f = path.join(root, 'public', 'strokes', set, `${b}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
}, async (id) => {
  const f = path.join(guideDir, `${id}.txt`);
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
}, set === 'zh' ? 'hanzi' : 'kanjivg');
