// Renders Release 4 activity and stroke-order samples to PDF for visual QA.
// Usage: npx tsx scripts/render-r4.ts <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_CONFIG, type WorksheetConfig } from '../src/engine/types';
import { ensureFonts, ensureStrokes, generate } from '../src/engine/generate';
import { documentToPdf } from '../src/engine/pdf';
import { registry, strokes as strokeReg } from '../tests/helpers';

const out = process.argv[2] ?? 'out/r4';
fs.mkdirSync(out, { recursive: true });
const reg = registry();
const sr = strokeReg();
const ja = '水 | みず | water\n学校 | がっこう | school\nあ | a\n日本 | にほん | Japan';
const cases: [string, Partial<WorksheetConfig>, string][] = [
  ['ja-strokes-char', { language: 'japanese', mode: 'character', strokeOrder: true }, '永 | えい | eternity\n書 | しょ | write\nき | ki'],
  ['ja-strokes-word', { language: 'japanese', mode: 'word', strokeOrder: true }, ja],
  ['ja-progressive', { language: 'japanese', mode: 'word', activity: 'progressive', strokeOrder: true }, ja],
  ['ko-recall', { language: 'korean', mode: 'word', activity: 'recall' }, '학교 | hakgyo | school\n물 | mul | water\n사랑'],
  ['ar-recognition', { language: 'arabic', mode: 'word', activity: 'recognition' }, 'كِتَاب | kitāb | book\nقَلَم | qalam | pen\nبَيْت | bayt | house'],
  ['th-dictation', { language: 'thai', mode: 'word', activity: 'dictation' }, 'น้ำ | nam | water\nข้าว | khao | rice\nสวัสดี | sawatdi | hello'],
  ['he-recall-text', { language: 'hebrew', mode: 'text', activity: 'recall' }, 'שָׁלוֹם, מָה שְׁלוֹמְךָ? | shalom, ma shlomkha? | Hello, how are you?'],
];
for (const [name, patch, text] of cases) {
  const cfg: WorksheetConfig = { ...DEFAULT_CONFIG, ...patch } as WorksheetConfig;
  await ensureFonts(reg, cfg);
  await ensureStrokes(sr, text, cfg);
  const doc = generate(reg, text, cfg, sr);
  fs.writeFileSync(path.join(out, `${name}.pdf`), await documentToPdf(doc, reg));
  console.log(name.padEnd(18), 'pages', doc.pages.length, doc.warnings.join(' | '));
}
