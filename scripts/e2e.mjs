// End-to-end check in a real Chromium: every language x mode renders in the preview,
// the PDF download works, and layouts behave on desktop / tablet / phone.
// Usage: npm run build && node scripts/e2e.mjs [outDir]   (CHROME_PATH overrides the browser)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2] ?? 'out/e2e';
fs.mkdirSync(out, { recursive: true });
const port = 4317;
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'], { stdio: 'pipe' });
await new Promise((r) => { server.stdout.on('data', (d) => { if (String(d).includes(String(port))) r(); }); setTimeout(r, 8000); });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const results = [];
const errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://localhost:${port}/`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('.page svg', { timeout: 60000 });

  const langs = ['Arabic', 'Hebrew', 'Persian (Farsi)', 'Urdu', 'Hindi', 'Punjabi (Gurmukhi)', 'Punjabi (Shahmukhi)', 'Thai', 'Vietnamese', 'Amharic', 'Korean', 'Japanese', 'Mandarin Chinese',
    'French', 'German', 'Italian', 'Spanish', 'Danish', 'Swedish', 'Polish', 'Hungarian', 'Romanian', 'Greek', 'Russian', 'Turkish',
    'Indonesian', 'Tagalog', 'Somali', 'Swahili', 'Twi', 'Yoruba', 'Xhosa', 'Zulu', 'Portuguese (Brazil)'];
  const modes = [['Characters', 'character'], ['Words', 'word'], ['Text', 'text']];
  for (const lang of langs) {
    await page.locator('.lang', { hasText: lang }).click();
    for (const [label, mode] of modes) {
      await page.getByRole('radio', { name: label, exact: true }).click();
      await page.getByRole('button', { name: `Load ${mode} sample` }).click();
      await page.waitForFunction(() => !document.querySelector('.pages')?.classList.contains('busy') && document.querySelector('.page svg use'), null, { timeout: 60000 });
      await page.waitForTimeout(250);
      const info = await page.evaluate(() => ({
        pages: document.querySelectorAll('.page').length,
        glyphUses: document.querySelectorAll('.page svg use').length,
        warnings: Array.from(document.querySelectorAll('.notices p')).map((p) => p.textContent),
        pageno: document.querySelector('.pageno')?.textContent,
      }));
      const slug = `${lang.toLowerCase().replace(' (farsi)', '').replace(/[^a-z]+/g, '-').replace(/-$/, '')}-${mode}`;
      await page.locator('.page').first().screenshot({ path: path.join(out, `${slug}-preview.png`) });
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.getByRole('button', { name: 'Download PDF' }).click()]);
      const pdfPath = path.join(out, `${slug}.pdf`);
      await dl.saveAs(pdfPath);
      const head = fs.readFileSync(pdfPath).subarray(0, 5).toString();
      const pdfPages = (fs.readFileSync(pdfPath).toString('latin1').match(/\/Type \/Page\b(?!s)/g) ?? []).length;
      results.push({ lang, mode, previewPages: info.pages, glyphUses: info.glyphUses, pdfHeader: head, pdfBytes: fs.statSync(pdfPath).size, pdfFile: dl.suggestedFilename(), warnings: info.warnings });
      console.log(`${slug.padEnd(22)} previewPages=${info.pages} glyphs=${info.glyphUses} pdf=${head} ${fs.statSync(pdfPath).size}B ${info.warnings.join(' | ')}`);
    }
  }

  // Release 2: every library set loads and renders without warnings
  const waitRender = async () => {
    await page.waitForFunction(() => !document.querySelector('.pages')?.classList.contains('busy') && document.querySelector('.page svg use'), null, { timeout: 60000 });
    await page.waitForTimeout(200);
  };
  const snapshot = () => page.evaluate(() => ({
    pages: document.querySelectorAll('.page').length,
    glyphUses: document.querySelectorAll('.page svg use').length,
    warnings: Array.from(document.querySelectorAll('.notices p')).map((p) => p.textContent),
    text: Array.from(document.querySelectorAll('.page svg g[data-text]')).map((t) => t.getAttribute('data-text')).join(' '),
  }));
  let setCount = 0;
  for (const lang of langs) {
    await page.locator('.lang', { hasText: lang }).click();
    const ids = await page.locator('#library option').evaluateAll((os) => os.map((o) => o.value));
    for (const id of ids) {
      await page.selectOption('#library', id);
      await page.getByRole('button', { name: 'Use this set' }).click();
      await waitRender();
      const info = await snapshot();
      setCount++;
      const bad = info.glyphUses === 0 || info.warnings.length > 0;
      results.push({ lang, librarySet: id, previewPages: info.pages, glyphUses: info.glyphUses, warnings: info.warnings, ok: !bad });
      if (bad) { errors.push(`library ${lang}/${id}: glyphs=${info.glyphUses} ${info.warnings.join(' | ')}`); }
    }
    console.log(`library ${lang.padEnd(16)} ${ids.length} sets rendered`);
  }
  console.log(`library sets rendered: ${setCount}`);

  // Release 2 feature screenshots and PDFs
  const feature = async (slug) => {
    await waitRender();
    await page.locator('.page').first().screenshot({ path: path.join(out, `r2-${slug}-preview.png`) });
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.getByRole('button', { name: 'Download PDF' }).click()]);
    await dl.saveAs(path.join(out, `r2-${slug}.pdf`));
    const info = await snapshot();
    results.push({ feature: slug, ...info });
    console.log(`feature ${slug.padEnd(26)} pages=${info.pages} glyphs=${info.glyphUses} ${info.warnings.join(' | ')}`);
    return info;
  };
  const useSet = async (lang, titleRe) => {
    await page.locator('.lang', { hasText: lang }).click();
    const id = await page.locator('#library option').evaluateAll((os, re) => os.find((o) => new RegExp(re).test(o.textContent))?.value, titleRe);
    if (!id) throw new Error(`no set matching ${titleRe} for ${lang}`);
    await page.selectOption('#library', id);
    await page.getByRole('button', { name: 'Use this set' }).click();
  };
  await useSet('Korean', 'word|Word');
  await page.getByLabel(/Add automatic/).check();
  const ko = await feature('korean-rr-above');
  if (!/[a-z]/.test(ko.text)) errors.push('Korean romanisation not shown');
  await page.selectOption('#ann', 'beside');
  await feature('korean-beside');
  await page.selectOption('#ann', 'key');
  const key = await feature('korean-answer-key');
  if (!/Answer key/.test(key.text)) errors.push('Answer key page missing');
  await page.selectOption('#ann', 'above');
  await page.getByLabel(/Add automatic/).uncheck();
  await useSet('Japanese', 'Hiragana');
  await page.getByLabel(/Add automatic/).check();
  await feature('japanese-hiragana-romaji');
  await page.getByLabel(/Add automatic/).uncheck();
  await useSet('Amharic', 'Family table');
  await feature('amharic-families');
  await useSet('Arabic', 'ositional');
  await feature('arabic-positional-forms');
  await useSet('Hebrew', 'word|Word');
  await page.selectOption('#marks', 'progressive');
  await feature('hebrew-progressive-niqqud');
  await page.selectOption('#marks', 'show');
  await useSet('Vietnamese', 'word|Word');
  await page.selectOption('#marks', 'hide');
  await feature('vietnamese-tones-hidden');
  await page.selectOption('#marks', 'show');
  await useSet('Thai', 'umber');
  await page.getByLabel(/digits/).check();
  await feature('thai-native-digits');
  await page.getByLabel(/digits/).uncheck();

  // Release 3: import a native-script CSV/TSV in every language, use it in a worksheet, export Anki + CSV
  const fixtures = { Arabic: 'arabic.csv', Hebrew: 'hebrew.csv', 'Persian (Farsi)': 'persian.csv', Thai: 'thai.tsv', Vietnamese: 'vietnamese.csv', Amharic: 'amharic.csv', Korean: 'korean.csv', Japanese: 'japanese.csv' };
  const expected = { Arabic: 4, Hebrew: 4, 'Persian (Farsi)': 3, Thai: 5, Vietnamese: 9, Amharic: 6, Korean: 4, Japanese: 4 };
  await page.selectOption('#ann', 'above');
  for (const [lang, file] of Object.entries(fixtures)) {
    await page.locator('.lang', { hasText: lang }).click();
    await page.getByRole('button', { name: 'Import CSV / TXT…' }).click();
    await page.locator('dialog input[type=file]').setInputFiles(path.join('tests/fixtures', file));
    const importBtn = page.locator('dialog').getByRole('button', { name: /^Import \d+ entr/ });
    await importBtn.waitFor();
    const label = await importBtn.textContent();
    const warn = await page.locator('dialog .check-list .warn').count();
    if (lang === 'Japanese') await page.locator('dialog').screenshot({ path: path.join(out, 'r3-import-dialog.png') });
    await importBtn.click();
    const status = await page.locator('dialog .notice.ok').textContent();
    await page.getByRole('button', { name: 'Open collection' }).click();
    await page.getByRole('button', { name: /Use all in worksheet/ }).waitFor();
    if (lang === 'Japanese') await page.locator('dialog').screenshot({ path: path.join(out, 'r3-collection-manager.png') });
    let ankiCards = null;
    if (lang === 'Japanese' || lang === 'Amharic') {
      const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download Anki CSV/ }).click()]);
      const f = path.join(out, `r3-${lang.toLowerCase()}-anki.csv`);
      await dl.saveAs(f);
      const txt = fs.readFileSync(f, 'utf8');
      ankiCards = txt.split(/\r\n/).filter((l) => l && !l.startsWith('#') && !l.startsWith('﻿#')).length;
      if (!txt.startsWith('#separator:Comma')) errors.push(`${lang}: Anki file must start with its headers (no BOM)`);
      if (!txt.includes('#columns:Card_ID,Language,Script,Exercise_Type,Front,Back')) errors.push(`${lang}: Anki header missing`);
      const [dl2] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click()]);
      await dl2.saveAs(path.join(out, `r3-${lang.toLowerCase()}-collection.csv`));
    }
    await page.getByRole('button', { name: /Use all in worksheet/ }).click();
    await waitRender();
    const info = await snapshot();
    const n = Number(/Import (\d+)/.exec(label)[1]);
    const ok = n === expected[lang] && warn === 0 && info.glyphUses > 0 && info.warnings.length === 0;
    if (!ok) errors.push(`import ${lang}: entries=${n} warn=${warn} glyphs=${info.glyphUses} ${info.warnings.join(' | ')}`);
    await page.locator('.page').first().screenshot({ path: path.join(out, `r3-${lang.split(' ')[0].toLowerCase()}-collection-preview.png`) });
    results.push({ r3import: lang, file, entries: n, scriptWarnings: warn, status, glyphUses: info.glyphUses, ankiCards, ok });
    console.log(`import ${lang.padEnd(16)} entries=${n} warn=${warn} glyphs=${info.glyphUses} anki=${ankiCards ?? '-'} ${status}`);
  }
  // Re-import into the same collection: duplicates are not added, existing values kept
  await page.locator('.lang', { hasText: 'Korean' }).click();
  await page.getByRole('button', { name: 'Manage…' }).click();
  await page.locator('dialog').getByRole('button', { name: 'Import file…' }).click();
  await page.locator('dialog input[type=file]').setInputFiles('tests/fixtures/korean.csv');
  const again = await page.locator('dialog').getByRole('button', { name: /^Import \d+ entr/ }).textContent();
  if (!/Import 0 entries/.test(again)) errors.push(`re-import should add 0, got: ${again}`);
  results.push({ r3reimport: again });
  console.log(`re-import korean: ${again}`);
  await page.keyboard.press('Escape');
  // Collections survive a reload (IndexedDB)
  await page.reload();
  await page.waitForSelector('.page svg', { timeout: 60000 });
  await page.locator('.lang', { hasText: 'Thai' }).click();
  const persisted = await page.locator('#my-col option').count();
  if (persisted < 1) errors.push('collections did not survive reload');
  results.push({ r3persistedAfterReload: persisted });
  console.log(`collections for Thai after reload: ${persisted}`);
  // The title follows the collection in use, and each language keeps its own
  const title = page.locator('#title');
  const expectTitle = async (want, when) => {
    await page.waitForTimeout(150);
    const got = await title.inputValue();
    results.push({ titleCheck: when, got });
    if (got !== want) errors.push(`title ${when}: expected "${want}", got "${got}"`);
  };
  const saveSet = async (name) => {
    await page.getByRole('button', { name: 'Save my text as a set' }).click();
    await page.getByLabel('Set name', { exact: true }).fill(name);
    await page.locator('.collections form').getByRole('button', { name: 'Save' }).click();
    await page.locator('.collections [role=status]', { hasText: name }).waitFor();
  };
  await page.locator('.lang', { hasText: 'Hindi' }).click();
  await title.fill('');
  await saveSet('Hindi Script - Weekends & Hobbies');
  await expectTitle('Hindi Script - Weekends & Hobbies', 'after saving the text as a set');
  await saveSet('Hindi Script - Food');
  await expectTitle('Hindi Script - Food', 'after saving again under another name');
  await page.locator('#my-col').selectOption({ label: await page.locator('#my-col option', { hasText: 'Weekends' }).textContent() });
  await page.getByRole('button', { name: 'Use this collection' }).click();
  await page.locator('.lang', { hasText: 'Danish' }).click();
  await expectTitle('', 'in a language with no title yet');
  await title.fill('Typed title');
  await saveSet('Danish - Daily routine');
  await expectTitle('Typed title', 'typed by hand, after saving a set');
  await page.getByRole('button', { name: 'Use this collection' }).click();
  await expectTitle('Danish - Daily routine', 'after using a collection');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expectTitle('Danish - Daily routine', 'after Reset');
  const [tdl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF' }).click()]);
  results.push({ titlePdf: tdl.suggestedFilename() });
  await page.locator('.lang', { hasText: 'Hindi' }).click();
  await expectTitle('Hindi Script - Weekends & Hobbies', 'back in the first language');
  const picked = await page.locator('#my-col option:checked').textContent();
  if (!picked.includes('Weekends')) errors.push(`collection list shows "${picked}", not the collection in use`);
  await page.getByRole('button', { name: /^Load \w+ sample/ }).click();
  await expectTitle('', 'after a sample replaces the collection');
  await title.fill('Typed title');
  await page.getByRole('button', { name: 'Manage…' }).click();
  await page.locator('dialog').getByRole('button', { name: 'Use all in worksheet' }).click();
  await expectTitle('Hindi Script - Food', 'after using a collection from the manager');
  await page.reload();
  await page.waitForSelector('.page svg', { timeout: 60000 });
  await expectTitle('Hindi Script - Food', 'after a reload');
  await page.locator('.lang', { hasText: 'Thai' }).click();
  // Presets export/import
  await page.getByLabel('Preset name').fill('Thai big');
  await page.getByRole('button', { name: 'Save preset' }).click();
  const [pdl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export presets' }).click()]);
  const presetPath = path.join(out, 'r3-presets.json');
  await pdl.saveAs(presetPath);
  await page.getByRole('button', { name: 'Delete preset Thai big' }).click();
  await page.locator('input[type=file][accept*="json"]').setInputFiles(presetPath);
  await page.getByText('Imported 1 preset').waitFor();
  const back = await page.getByRole('button', { name: 'Thai big' }).count();
  if (!back) errors.push('preset import failed');
  console.log(`preset export/import: ${back ? 'ok' : 'FAILED'}`);
  results.push({ r3presets: !!back });
  // Phone layout of the manager
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Content', exact: true }).click();
  await page.getByRole('button', { name: 'Manage…' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, 'r3-manager-phone.png') });
  const modalOverflow = await page.evaluate(() => { const d = document.querySelector('dialog .modal-body'); return d ? d.scrollWidth > d.clientWidth + 1 : null; });
  console.log(`manager on phone: body overflow=${modalOverflow}`);
  results.push({ r3managerPhoneOverflow: modalOverflow });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 900 });

  // Hindi, Urdu, Punjabi: transliteration, conjunct cells, Nastaliq guide
  await useSet('Hindi', 'Beginner words');
  await page.getByLabel(/Add automatic/).check();
  const hiT = await feature('hindi-translit');
  if (!/pānī|kitāba/.test(hiT.text)) errors.push('Hindi transliteration not shown');
  await page.getByLabel(/Add automatic/).uncheck();
  await useSet('Punjabi (Gurmukhi)', 'Subjoined');
  await page.selectOption('#guide', 'square');
  await feature('punjabi-pairin-square');
  await page.selectOption('#guide', 'auto');
  await useSet('Urdu', 'Beginner sentences');
  await feature('urdu-nastaliq-text');
  await useSet('Punjabi (Shahmukhi)', 'Numbers 1');
  await feature('shahmukhi-numbers');

  // Release 4: stroke order, activities, practice window
  await page.locator('.lang', { hasText: 'Japanese' }).click();
  await page.getByRole('radio', { name: 'Characters', exact: true }).click();
  await page.locator('#content-text').fill('永 | えい | eternity\n書 | しょ | write\nき | ki');
  await page.getByLabel(/Stroke-order strip/).check();
  await waitRender();
  const strokePaths = await page.locator('.page').first().locator('svg path[transform]').count();
  await page.locator('.page').first().screenshot({ path: path.join(out, 'r4-stroke-order-preview.png') });
  const [sdl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF' }).click()]);
  await sdl.saveAs(path.join(out, 'r4-stroke-order.pdf'));
  if (strokePaths !== 15 + 55 + 10) errors.push(`stroke strip paths: expected 80, got ${strokePaths}`);
  console.log(`stroke strips: ${strokePaths} stroke paths in preview (永 5, 書 10, き 4 strokes → 80 cumulative)`);
  results.push({ r4strokePaths: strokePaths });
  await page.getByLabel(/Stroke-order strip/).uncheck();

  for (const lang of ['Arabic', 'Thai', 'Korean', 'Japanese']) {
    await page.locator('.lang', { hasText: lang }).click();
    const id = await page.locator('#library option').evaluateAll((os) => os.find((o) => /Beginner words/.test(o.textContent))?.value);
    await page.selectOption('#library', id);
    await page.getByRole('button', { name: 'Use this set' }).click();
    for (const act of ['recall', 'recognition', 'dictation', 'progressive']) {
      await page.selectOption('#activity', act);
      await waitRender();
      const info = await snapshot();
      const bad = info.warnings.filter((w) => !/no reading or meaning/.test(w));
      const hasKey = /Answer key/.test(info.text);
      if (bad.length || !hasKey || !info.pages) errors.push(`${lang} ${act}: key=${hasKey} ${bad.join(' | ')}`);
      results.push({ r4activity: `${lang} ${act}`, pages: info.pages, answerKey: hasKey, warnings: info.warnings });
      if (lang === 'Arabic' || lang === 'Japanese') {
        await page.locator('.page').first().screenshot({ path: path.join(out, `r4-${lang.toLowerCase()}-${act}.png`) });
        const [adl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF' }).click()]);
        await adl.saveAs(path.join(out, `r4-${lang.toLowerCase()}-${act}.pdf`));
      }
      console.log(`activity ${lang.padEnd(9)} ${act.padEnd(12)} pages=${info.pages} key=${hasKey} ${info.warnings.join(' | ')}`);
    }
    await page.selectOption('#activity', 'trace');
  }

  // Practice window: write 十 with the mouse in the right order and direction, then the wrong way
  await page.locator('.lang', { hasText: 'Japanese' }).click();
  await page.locator('#content-text').fill('十 | じゅう | ten\n水 | みず | water\n学校 | がっこう | school\n日本 | にほん | Japan');
  await page.getByRole('button', { name: /Practise on screen/ }).click();
  const pad = page.locator('dialog .pad canvas');
  await pad.waitFor();
  await page.waitForSelector('dialog .stroke-demo svg');
  const box = await pad.boundingBox();
  const drag = async (fx1, fy1, fx2, fy2) => {
    await page.mouse.move(box.x + box.width * fx1, box.y + box.height * fy1);
    await page.mouse.down();
    for (let k = 1; k <= 12; k++) await page.mouse.move(box.x + box.width * (fx1 + (fx2 - fx1) * k / 12), box.y + box.height * (fy1 + (fy2 - fy1) * k / 12));
    await page.mouse.up();
  };
  await drag(0.12, 0.47, 0.88, 0.47); // horizontal, left to right
  await drag(0.5, 0.1, 0.5, 0.92);    // vertical, top to bottom
  const goodVerdicts = await page.locator('dialog .stroke-check li').allTextContents();
  await page.locator('dialog').screenshot({ path: path.join(out, 'r4-practice-write.png') });
  await page.locator('dialog').getByRole('button', { name: 'Clear' }).click();
  await drag(0.5, 0.92, 0.5, 0.1);    // vertical first, bottom to top
  const badVerdicts = await page.locator('dialog .stroke-check li').allTextContents();
  console.log(`stroke check right way: ${goodVerdicts.join(' / ')}`);
  console.log(`stroke check wrong way: ${badVerdicts.join(' / ')}`);
  if (!goodVerdicts.every((t) => /match/.test(t)) || goodVerdicts.length !== 2) errors.push('stroke check rejected a correct 十');
  if (!badVerdicts.some((t) => /different stroke|opposite/.test(t))) errors.push('stroke check accepted a wrong 十');
  results.push({ r4strokeCheck: { right: goodVerdicts, wrong: badVerdicts } });
  await page.locator('dialog').getByRole('button', { name: 'Undo' }).click();
  await drag(0.12, 0.47, 0.88, 0.47);
  await page.locator('dialog').getByRole('button', { name: 'Save attempt' }).click();
  const attempts = await page.locator('dialog .compare img').count();
  console.log(`saved attempts shown beside the model: ${attempts}`);
  if (attempts !== 1) errors.push('save attempt failed');
  // Quiz
  await page.locator('dialog').getByRole('tab', { name: 'Recognise and recall' }).click();
  await page.locator('dialog .quiz-options button').first().click();
  const fb = await page.locator('dialog .quiz-card [role=status]').textContent();
  await page.locator('dialog').screenshot({ path: path.join(out, 'r4-practice-quiz.png') });
  console.log(`quiz feedback: ${fb}`);
  if (!/Correct|Not quite/.test(fb)) errors.push('quiz gave no feedback');
  // Audio check
  await page.locator('dialog').getByRole('tab', { name: 'Listen and write' }).click();
  await page.waitForTimeout(1800);
  const audio = (await page.locator('dialog .audio-status, dialog .notice.warn').first().textContent()) ?? '';
  const startDisabled = await page.locator('dialog').getByRole('button', { name: /Start dictation/ }).isDisabled();
  await page.locator('dialog').screenshot({ path: path.join(out, 'r4-practice-listen.png') });
  console.log(`audio status: ${audio.slice(0, 120)} | start disabled=${startDisabled}`);
  results.push({ r4audioStatus: audio, startDisabled });
  if (/No .* voice/.test(audio) !== startDisabled) errors.push('audio button state does not match the voice check');
  // Phone layout of the practice window
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('dialog').getByRole('tab', { name: 'Write', exact: true }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, 'r4-practice-phone.png') });
  const practiceOverflow = await page.evaluate(() => { const d = document.querySelector('dialog .modal-body'); return d ? d.scrollWidth > d.clientWidth + 1 : null; });
  console.log(`practice on phone: overflow=${practiceOverflow}`);
  if (practiceOverflow) errors.push('practice window overflows on phone');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 900 });

  // Generated dialogues and stories for recall tests
  {
    await page.locator('.lang', { hasText: 'Japanese' }).click();
    const corpus = ['みず | mizu | water', 'えき | eki | station', 'こんにちは。 | konnichiwa | Hello.', 'えきはどこですか。 | eki wa doko desu ka | Where is the station?',
      'えきはあそこです。 | eki wa asoko desu | It is over there.', 'みずをください。 | mizu o kudasai | Water, please.', 'ありがとうございます。 | arigatō gozaimasu | Thank you.'].join('\n');
    await page.locator('#content-text').fill(corpus);
    const apiCalls = [];
    await page.route('https://api.anthropic.com/**', async (route) => {
      const req = route.request();
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      apiCalls.push(JSON.parse(req.postData() ?? '{}'));
      const script = { title: 'At the station', lines: [
        { speaker: 'Ken', text: 'すみません、えきはどこですか。', reading: 'sumimasen, eki wa doko desu ka', meaning: 'Excuse me, where is the station?', targets: ['えき'] },
        { speaker: 'Yui', text: 'えきはあそこです。', reading: 'eki wa asoko desu', meaning: 'It is over there.', targets: ['えき'] },
        { speaker: 'Ken', text: 'ありがとうございます。', reading: 'arigatō gozaimasu', meaning: 'Thank you.', targets: [] },
      ] };
      return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({
        id: 'msg_test', type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [{ type: 'text', text: JSON.stringify(script) }],
        stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 10, output_tokens: 10 } }) });
    });
    await page.getByRole('button', { name: /Generate a dialogue or story/ }).click();
    const dlg = page.locator('dialog');
    const counts = await dlg.locator('#cmp-src + small').textContent();
    console.log(`compose corpus: ${counts}`);
    await dlg.getByRole('button', { name: 'Generate', exact: true }).click();
    await dlg.locator('.script-lines li').first().waitFor();
    const offlineLines = await dlg.locator('.script-lines li').count();
    const marks = await dlg.locator('.script-lines mark').count();
    await dlg.screenshot({ path: path.join(out, 'compose-offline.png') });
    console.log(`offline dialogue: ${offlineLines} lines, ${marks} highlighted words, api calls=${apiCalls.length}`);
    if (offlineLines < 3 || !marks || apiCalls.length) errors.push('offline composer failed or used the network');
    // Claude path with a mocked API: checks the browser request and the parsed result.
    await dlg.getByRole('radio', { name: 'Write new with Claude' }).click();
    await dlg.locator('#cmp-key').fill('sk-ant-test-key');
    await dlg.getByRole('button', { name: /Generate/ }).click();
    await dlg.locator('.compose-title', { hasText: 'At the station' }).waitFor({ timeout: 20000 });
    const sent = apiCalls[0] ?? {};
    console.log(`claude request: model=${sent.model} format=${sent.output_config?.format?.type} fallbacks=${sent.fallbacks} lines shown=${await dlg.locator('.script-lines li').count()}`);
    if (sent.model !== 'claude-opus-5-5' || sent.output_config?.format?.type !== 'json_schema') errors.push('Claude request was not as expected');
    const keyStored = await page.evaluate(() => localStorage.getItem('ss.claudeKey'));
    if (keyStored) errors.push('API key was stored without "remember"');
    await dlg.screenshot({ path: path.join(out, 'compose-claude.png') });
    await dlg.getByRole('button', { name: /Save as collection/ }).click();
    await dlg.getByRole('button', { name: /Fill the gaps/ }).click();
    await waitRender();
    const cloze = await page.evaluate(() => ({
      text: Array.from(document.querySelectorAll('.page svg [aria-label], .page svg title, .page svg text')).map((n) => n.textContent ?? n.getAttribute('aria-label')).join(' '),
      editor: document.querySelector('#content-text')?.value ?? '',
      activity: document.querySelector('#activity')?.value,
      pages: document.querySelectorAll('.page').length,
    }));
    console.log(`fill-the-gaps sheet: activity=${cloze.activity} pages=${cloze.pages} editor first line="${cloze.editor.split('\n')[0]}"`);
    if (cloze.activity !== 'cloze' || !cloze.editor.includes('{えき}') || !cloze.editor.includes('| Ken')) errors.push('script did not reach the worksheet');
    await page.locator('.page').first().screenshot({ path: path.join(out, 'compose-cloze-preview.png') });
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.getByRole('button', { name: 'Download PDF' }).click()]);
    await dl.saveAs(path.join(out, 'compose-cloze.pdf'));
    const saved = await page.locator('#my-col option').allTextContents();
    console.log(`collections: ${saved.join(' / ')}`);
    if (!saved.some((t) => t.includes('At the station'))) errors.push('generated script was not saved as a collection');
    results.push({ compose: { offlineLines, marks, claudeModel: sent.model, clozePages: cloze.pages, saved } });
    // Phone layout of the generator
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Content', exact: true }).click();
    await page.getByRole('button', { name: /Generate a dialogue or story/ }).click();
    await page.waitForTimeout(300);
    const composeOverflow = await page.evaluate(() => { const d = document.querySelector('dialog .modal-body'); return d ? d.scrollWidth > d.clientWidth + 1 : null; });
    await page.screenshot({ path: path.join(out, 'compose-phone.png') });
    console.log(`generator on phone: overflow=${composeOverflow}`);
    if (composeOverflow) errors.push('generator overflows on phone');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.unroute('https://api.anthropic.com/**');
  }

  // Responsive layouts
  for (const [name, w, h] of [['desktop', 1440, 900], ['tablet-landscape', 1180, 820], ['tablet-portrait', 800, 1280], ['phone', 390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, `layout-${name}.png`) });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    results.push({ layout: name, horizontalOverflow: overflow });
    console.log(`layout ${name}: horizontal overflow=${overflow}`);
  }
  // Phone: preview tab
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, 'layout-phone-preview.png') });
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, 'layout-phone-settings.png') });
  // Dark theme
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('button', { name: /Switch to dark theme/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, 'layout-desktop-dark.png') });
} catch (e) {
  errors.push(`exception: ${e.stack ?? e}`);
} finally {
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ results, errors }, null, 2));
  console.log(`console/page errors: ${errors.length}`, errors.slice(0, 5));
  await browser.close();
  server.kill();
  process.exit(errors.length ? 1 : 0);
}
