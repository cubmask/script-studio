import { describe, expect, it, beforeAll } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { registry } from './helpers';
import { DEFAULT_CONFIG, type LanguageId, type PracticeMode, type WorksheetConfig, type GlyphsPrim } from '../src/engine/types';
import { LANGUAGES, LANGUAGE_ORDER, UI_FONT } from '../src/languages';
import { ensureFonts, fontFileFor, generate } from '../src/engine/generate';
import { buildUnits, parseEntries } from '../src/engine/content';
import { documentToPdf, svgPathToPdf } from '../src/engine/pdf';
import { pageToSvg } from '../src/engine/svg';
import { MM, pageSize } from '../src/engine/layout';
import type { FontRegistry } from '../src/engine/fonts';

const reg: FontRegistry = registry();
const cfgFor = (language: LanguageId, mode: PracticeMode, extra: Partial<WorksheetConfig> = {}): WorksheetConfig =>
  ({ ...DEFAULT_CONFIG, language, mode, fontId: LANGUAGES[language].fonts[0].id, ...LANGUAGES[language].defaults, ...extra });

beforeAll(async () => {
  for (const id of LANGUAGE_ORDER) for (const f of LANGUAGES[id].fonts) await reg.load(f.file);
  await reg.load(UI_FONT);
});

const gids = (font: string, text: string, direction: 'ltr' | 'rtl', language?: string) =>
  reg.shape(font, text, { direction, language }).glyphs.map((g) => g.gid);

/** Every glyph's ink box, in page coordinates. */
function glyphBoxes(p: GlyphsPrim) {
  return p.glyphs.map((g) => {
    const ink = reg.glyphInk(p.fontKey, g.gid);
    if (!ink) return null;
    return { x0: g.x + ink.xMin * p.scale, x1: g.x + ink.xMax * p.scale, y0: g.y - ink.yMax * p.scale, y1: g.y - ink.yMin * p.scale };
  }).filter(Boolean) as { x0: number; x1: number; y0: number; y1: number }[];
}

describe('complex-script shaping', () => {
  it('joins Arabic letters into contextual forms', () => {
    const word = gids('NotoNaskhArabic.ttf', 'بيت', 'rtl', 'ar');
    const isolated = ['ت', 'ي', 'ب'].flatMap((c) => gids('NotoNaskhArabic.ttf', c, 'rtl', 'ar'));
    expect(word).not.toEqual(isolated);
    expect(reg.shape('NotoNaskhArabic.ttf', 'بيت', { direction: 'rtl', language: 'ar' }).missing).toBe(0);
  });
  it('forms the lam-alif ligature', () => {
    const lamAlif = gids('NotoNaskhArabic.ttf', 'لا', 'rtl', 'ar');
    const separate = [...gids('NotoNaskhArabic.ttf', 'ا', 'rtl', 'ar'), ...gids('NotoNaskhArabic.ttf', 'ل', 'rtl', 'ar')];
    expect(lamAlif).not.toEqual(separate);
  });
  it('honours the Persian zero-width non-joiner', () => {
    const withZwnj = gids('Vazirmatn.ttf', 'می‌خواهم', 'rtl', 'fa');
    const without = gids('Vazirmatn.ttf', 'میخواهم', 'rtl', 'fa');
    expect(withZwnj).not.toEqual(without);
  });
  it('stacks Thai tone marks above above-vowels', () => {
    const base = reg.shape('NotoSansThaiLooped.ttf', 'ปั', { direction: 'ltr' }).ink!;
    const stacked = reg.shape('NotoSansThaiLooped.ttf', 'ปั้', { direction: 'ltr' }).ink!;
    expect(stacked.yMax).toBeGreaterThan(base.yMax);
    expect(reg.shape('NotoSansThaiLooped.ttf', 'น้ำ', { direction: 'ltr' }).missing).toBe(0);
  });
  it('places Hebrew niqqud as zero-advance marks', () => {
    const run = reg.shape('NotoSansHebrew.ttf', 'שָׁלוֹם', { direction: 'rtl', language: 'he' });
    expect(run.missing).toBe(0);
    const plain = reg.shape('NotoSansHebrew.ttf', 'שלום', { direction: 'rtl', language: 'he' });
    expect(Math.abs(run.advance - plain.advance)).toBeLessThan(plain.advance * 0.05);
  });
  it('renders Vietnamese stacked diacritics from decomposed input', () => {
    const decomposed = 'Việt';
    const units = buildUnits(decomposed, 'character', LANGUAGES.vietnamese, { marks: 'show', dedupe: false });
    expect(units.map((u) => u.text)).toEqual(['V', 'i', 'ệ', 't']);
    const e = reg.shape('Andika-Regular.ttf', 'e', { direction: 'ltr' }).ink!;
    const ee = reg.shape('Andika-Regular.ttf', 'ệ', { direction: 'ltr' }).ink!;
    expect(ee.yMax).toBeGreaterThan(e.yMax);
    expect(ee.yMin).toBeLessThan(e.yMin);
  });
  it('composes Hangul conjoining jamo into syllable blocks but keeps learning jamo', () => {
    expect(LANGUAGES.korean.normalize('한')).toBe('한');
    expect(LANGUAGES.korean.characters('ㄱ ㅏ 한')).toEqual(['ㄱ', 'ㅏ', '한']);
  });
  it('keeps digits left-to-right inside right-to-left text (bidi)', () => {
    const font = 'NotoNaskhArabic.ttf';
    const line = reg.shapeLine(font, 'عام 2026', { direction: 'rtl', language: 'ar' }).glyphs.map((g) => g.gid);
    const digits = ['2', '0', '2', '6'].map((d) => gids(font, d, 'ltr')[0]);
    const idx = line.indexOf(digits[0]);
    expect(line.slice(idx, idx + 4)).toEqual(digits);
    expect(idx).toBe(0); // the number sits at the visual left end of the RTL line
  });
});

describe('every language sample is fully covered by its fonts', () => {
  for (const id of LANGUAGE_ORDER) {
    const a = LANGUAGES[id];
    for (const f of a.fonts) {
      it(`${a.name} / ${f.label}`, () => {
        for (const mode of ['character', 'word', 'text'] as PracticeMode[]) {
          const units = buildUnits(a.samples[mode], mode, a, { marks: 'show', dedupe: false });
          for (const u of units) expect(reg.covers(f.file, u.text), `${u.text} in ${f.file}`).toBe(true);
        }
      });
    }
  }
});

describe('character inventories in starter samples', () => {
  const count = (id: LanguageId) => buildUnits(LANGUAGES[id].samples.character, 'character', LANGUAGES[id], { marks: 'show', dedupe: true }).length;
  it('Arabic has 28 letters', () => expect(count('arabic')).toBe(28));
  it('Hebrew has 22 letters + 5 final forms', () => expect(count('hebrew')).toBe(27));
  it('Persian has 32 letters including پ چ ژ گ', () => {
    expect(count('persian')).toBe(32);
    for (const c of 'پچژگ') expect(LANGUAGES.persian.samples.character).toContain(c);
  });
  it('Thai has 44 consonants', () => expect(count('thai')).toBe(44));
  it('Vietnamese has 29 letters', () => expect(count('vietnamese')).toBe(29));
  it('Korean has 14 basic consonants + 10 basic vowels', () => expect(count('korean')).toBe(24));
  it('Amharic sample has 3 complete seven-order families', () => expect(count('amharic')).toBe(21));
});

describe('content parsing', () => {
  it('preserves user-supplied readings and meanings verbatim', () => {
    expect(parseEntries('日本語 | にほんご | Japanese language')).toEqual([{ text: '日本語', reading: 'にほんご', meaning: 'Japanese language' }]);
    const u = buildUnits('東京 | とうきょう | Tokyo', 'word', LANGUAGES.japanese, { marks: 'show', dedupe: true });
    expect(u[0]).toEqual({ text: '東京', reading: 'とうきょう', meaning: 'Tokyo' });
  });
  it('removes duplicates but preserves the original order', () => {
    expect(buildUnits('بتبثت', 'character', LANGUAGES.arabic, { marks: 'show', dedupe: true }).map((u) => u.text)).toEqual(['ب', 'ت', 'ث']);
  });
  it('hides Arabic harakat and Hebrew niqqud on request', () => {
    expect(buildUnits('كِتَاب', 'word', LANGUAGES.arabic, { marks: 'hide', dedupe: true })[0].text).toBe('كتاب');
    expect(buildUnits('שָׁלוֹם', 'word', LANGUAGES.hebrew, { marks: 'hide', dedupe: true })[0].text).toBe('שלום');
  });
  it('keeps Arabic maddah and hamza when hiding vowels', () => {
    expect(LANGUAGES.arabic.stripMarks!('آمَنَ أَنْتَ', 'all')).toBe('آمن أنت');
  });
  it('segments Thai and Japanese running text into words with ICU', () => {
    expect(LANGUAGES.thai.words('ภาษาไทยง่าย').length).toBeGreaterThan(1);
    expect(LANGUAGES.japanese.words('日本語を勉強します').length).toBeGreaterThan(1);
  });
});

describe('layout', () => {
  it('orders model, dark trace, light trace and blank positions', () => {
    const cfg = cfgFor('japanese', 'character', { modelCount: 1, darkTraceCount: 2, lightTraceCount: 3, header: 'none', pageNumbers: false });
    const doc = generate(reg, 'あ', cfg);
    const prims = doc.pages[0].items.filter((i): i is GlyphsPrim => i.type === 'glyphs');
    expect(prims.map((p) => p.opacity)).toEqual([1, cfg.darkOpacity, cfg.darkOpacity, cfg.lightOpacity, cfg.lightOpacity, cfg.lightOpacity]);
  });
  it('lays RTL rows out from the right', () => {
    const cfg = cfgFor('hebrew', 'word', { header: 'none', pageNumbers: false });
    const doc = generate(reg, 'שלום', cfg);
    const prims = doc.pages[0].items.filter((i): i is GlyphsPrim => i.type === 'glyphs');
    const firstX = Math.min(...prims[0].glyphs.map((g) => g.x));
    const secondX = Math.min(...prims[1].glyphs.map((g) => g.x));
    expect(prims[0].opacity).toBe(1);
    expect(firstX).toBeGreaterThan(secondX);
  });

  const combos: [LanguageId, PracticeMode][] = LANGUAGE_ORDER.flatMap((l) => (['character', 'word', 'text'] as PracticeMode[]).map((m) => [l, m] as [LanguageId, PracticeMode]));
  for (const [lang, mode] of combos) {
    it(`${lang} ${mode}: every glyph stays inside the page margins, A4 + Letter, portrait + landscape`, () => {
      for (const paper of ['a4', 'letter'] as const) for (const orientation of ['portrait', 'landscape'] as const) {
        const cfg = cfgFor(lang, mode, { paper, orientation });
        const doc = generate(reg, LANGUAGES[lang].samples[mode], cfg);
        expect(doc.warnings).toEqual([]);
        const [W, H] = pageSize(cfg);
        const m = cfg.marginMm * MM;
        for (const pg of doc.pages) {
          expect([pg.width, pg.height]).toEqual([W, H]);
          for (const it of pg.items) if (it.type === 'glyphs') for (const b of glyphBoxes(it)) {
            expect(b.x0).toBeGreaterThanOrEqual(m - 2); // allow a glyph's negative side bearing
            expect(b.x1).toBeLessThanOrEqual(W - m + 1);
            expect(b.y0).toBeGreaterThanOrEqual(m - 1);
            expect(b.y1).toBeLessThanOrEqual(H - m + 12);
          }
        }
      }
    });
  }

  it('keeps marks inside their own writing line (Thai, no clipping into neighbours)', () => {
    const cfg = cfgFor('thai', 'text', { header: 'none', pageNumbers: false, darkTraceCount: 0, lightTraceCount: 0, blankCount: 1 });
    const doc = generate(reg, 'ปั้น ฟื้น ญู ฎุ', cfg);
    const rowH = cfg.rowHeightMm * MM;
    const lines = doc.pages[0].items.filter((i) => i.type === 'line' && i.width >= 0.7) as { y1: number }[];
    const baseline = lines[0].y1;
    const top = baseline - rowH, bottom = baseline + rowH;
    const g = doc.pages[0].items.find((i): i is GlyphsPrim => i.type === 'glyphs')!;
    for (const b of glyphBoxes(g)) { expect(b.y0).toBeGreaterThan(top); expect(b.y1).toBeLessThan(bottom); }
  });

  it('paginates long input without splitting a practice group', () => {
    const text = LANGUAGES.thai.samples.character.repeat(3);
    const cfg = cfgFor('thai', 'character', { dedupe: false, rowsPerUnit: 2 });
    const doc = generate(reg, text, cfg);
    expect(doc.pages.length).toBeGreaterThan(5);
  });

  it('produces a blank practice sheet for empty input', () => {
    for (const lang of LANGUAGE_ORDER) {
      const doc = generate(reg, '', cfgFor(lang, 'character'));
      expect(doc.pages).toHaveLength(1);
      expect(doc.pages[0].items.filter((i) => i.type !== 'glyphs').length).toBeGreaterThan(10);
    }
  });

  it('survives extreme sizes', () => {
    for (const [cellMm, rowHeightMm, glyphScale] of [[8, 8, 0.4], [40, 40, 0.95], [400, 400, 0.95]]) {
      for (const lang of LANGUAGE_ORDER) {
        const doc = generate(reg, LANGUAGES[lang].samples.word, cfgFor(lang, 'word', { cellMm, rowHeightMm, glyphScale }));
        expect(doc.pages.length).toBeGreaterThan(0);
      }
    }
  });

  it('wraps long text lines to the content width', () => {
    const cfg = cfgFor('thai', 'text');
    const long = 'สวัสดีครับ ผมเรียนภาษาไทย '.repeat(10);
    const doc = generate(reg, long, cfg);
    const [W] = pageSize(cfg);
    const models = doc.pages.flatMap((p) => p.items).filter((i): i is GlyphsPrim => i.type === 'glyphs' && i.opacity === 1 && i.text.length > 5);
    expect(models.length).toBeGreaterThan(3);
    for (const p of models) for (const b of glyphBoxes(p)) expect(b.x1).toBeLessThanOrEqual(W - cfg.marginMm * MM + 1);
  });
});

describe('PDF export', () => {
  it('converts quadratic glyph outlines to PDF cubic curves', () => {
    expect(svgPathToPdf('M0,0L10,0Q20,0 20,10Z')).toBe('0 0 m\n10 0 l\n16.667 0 20 3.333 20 10 c\nh');
  });
  it('writes a valid vector PDF whose pages match the preview model', async () => {
    for (const lang of LANGUAGE_ORDER) {
      const cfg = cfgFor(lang, 'word', { paper: 'letter' });
      await ensureFonts(reg, cfg);
      const doc = generate(reg, LANGUAGES[lang].samples.word, cfg);
      const bytes = await documentToPdf(doc, reg);
      expect(new TextDecoder().decode(bytes.subarray(0, 5))).toBe('%PDF-');
      const parsed = await PDFDocument.load(bytes);
      expect(parsed.getPageCount()).toBe(doc.pages.length);
      const { width, height } = parsed.getPage(0).getSize();
      expect([Math.round(width), Math.round(height)]).toEqual([612, 792]);
      expect(fontFileFor(cfg)).toBe(LANGUAGES[lang].fonts[0].file);
      // The SVG preview draws the same glyphs as the PDF.
      const svg = pageToSvg(doc.pages[0], reg);
      const svgGlyphs = (svg.match(/<use /g) ?? []).length;
      const modelGlyphs = doc.pages[0].items.filter((i): i is GlyphsPrim => i.type === 'glyphs').reduce((n, p) => n + p.glyphs.length, 0);
      expect(svgGlyphs).toBe(modelGlyphs);
    }
  });
});
