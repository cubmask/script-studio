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

  const langs = ['Arabic', 'Hebrew', 'Persian (Farsi)', 'Thai', 'Vietnamese', 'Amharic', 'Korean', 'Japanese'];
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
      const slug = `${lang.split(' ')[0].toLowerCase()}-${mode}`;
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
} finally {
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ results, errors }, null, 2));
  console.log(`console/page errors: ${errors.length}`, errors.slice(0, 5));
  await browser.close();
  server.kill();
  process.exit(errors.length ? 1 : 0);
}
