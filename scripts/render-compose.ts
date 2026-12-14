// Renders recall tests built from generated scripts (offline composer over each language's library) for visual QA.
// Usage: npx tsx scripts/render-compose.ts <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_CONFIG, type Activity, type LanguageId, type WorksheetConfig } from '../src/engine/types';
import { ensureFonts, generate } from '../src/engine/generate';
import { documentToPdf } from '../src/engine/pdf';
import { LANGUAGES } from '../src/languages';
import { composeOffline, corpusFromText, DEFAULT_COMPOSE, scriptToWorksheetText, type ScriptKind } from '../src/compose';
import { registry } from '../tests/helpers';

const out = process.argv[2] ?? 'out/compose';
fs.mkdirSync(out, { recursive: true });
const reg = registry();
const cases: [LanguageId, ScriptKind, Activity][] = [
  ['japanese', 'dialogue', 'cloze'], ['arabic', 'dialogue', 'cloze'], ['thai', 'story', 'cloze'], ['hindi', 'story', 'recall'],
  ['korean', 'dialogue', 'trace'], ['urdu', 'story', 'cloze'], ['vietnamese', 'dialogue', 'dictation'], ['amharic', 'story', 'cloze'],
];
for (const [id, kind, activity] of cases) {
  const a = LANGUAGES[id];
  const lib = a.library.filter((s) => ['Beginner vocabulary', 'Everyday expressions', 'Beginner sentences'].includes(s.category)).map((s) => s.lines).join('\n');
  const script = composeOffline(corpusFromText(`${lib}\n${a.samples.text}`, a), { ...DEFAULT_COMPOSE, kind, length: 6, speakers: ['A', 'B'] }, a);
  const text = scriptToWorksheetText(script.lines);
  const cfg = { ...DEFAULT_CONFIG, language: id, mode: 'text', activity, fontId: a.fonts[0].id, ...a.defaults, title: `${a.name} ${kind}` } as WorksheetConfig;
  await ensureFonts(reg, cfg);
  const doc = generate(reg, text, cfg);
  const name = `${id}-${kind}-${activity}`;
  fs.writeFileSync(path.join(out, `${name}.pdf`), await documentToPdf(doc, reg));
  console.log(name.padEnd(28), 'lines', script.lines.length, 'pages', doc.pages.length, doc.warnings.join(' | '));
}
