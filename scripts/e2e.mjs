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
