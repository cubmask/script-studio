// Renders each language's sample text in all three modes to PDF (and SVG of page 1) for visual QA.
// Usage: npx tsx scripts/render-samples.ts <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { FontRegistry } from '../src/engine/fonts';
import { DEFAULT_CONFIG, type PracticeMode, type WorksheetConfig } from '../src/engine/types';
import { LANGUAGES, LANGUAGE_ORDER } from '../src/languages';
import { ensureFonts, generate } from '../src/engine/generate';
import { documentToPdf } from '../src/engine/pdf';
import { pageToSvg } from '../src/engine/svg';

const out = process.argv[2] ?? 'out';
fs.mkdirSync(out, { recursive: true });
const reg = new FontRegistry(async (f) => fs.readFileSync(path.join('public/fonts', f)));
const only = process.argv[3];
for (const id of LANGUAGE_ORDER) {
  if (only && id !== only) continue;
  for (const mode of ['character', 'word', 'text'] as PracticeMode[]) {
    const cfg: WorksheetConfig = { ...DEFAULT_CONFIG, language: id, mode };
    await ensureFonts(reg, cfg);
    const t0 = performance.now();
    const doc = generate(reg, LANGUAGES[id].samples[mode], cfg);
    const pdf = await documentToPdf(doc, reg);
    const ms = Math.round(performance.now() - t0);
    fs.writeFileSync(path.join(out, `${id}-${mode}.pdf`), pdf);
    fs.writeFileSync(path.join(out, `${id}-${mode}.svg`), pageToSvg(doc.pages[0], reg));
    console.log(`${id.padEnd(11)} ${mode.padEnd(9)} guide=${doc.guide.padEnd(14)} units=${String(doc.unitCount).padStart(3)} pages=${doc.pages.length} pdf=${(pdf.length / 1024).toFixed(0)}KB ${ms}ms ${doc.warnings.join(' | ')}`);
  }
}
