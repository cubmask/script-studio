import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FontRegistry } from '../src/engine/fonts';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const fontDir = path.join(root, 'public', 'fonts');
export const registry = () => new FontRegistry(async (f) => fs.readFileSync(path.join(fontDir, f)));
