import { describe, expect, it } from 'vitest';
import { registry, strokes as strokeReg } from './helpers';
import { DEFAULT_CONFIG, type GlyphsPrim, type WorksheetConfig } from '../src/engine/types';
import { ensureFonts, ensureStrokes, generate, withoutHiddenNotes } from '../src/engine/generate';
import { buildUnits, parseEntries } from '../src/engine/content';
import { entriesToWorksheetText } from '../src/corpus/collections';
import { documentToPdf } from '../src/engine/pdf';
import { pageToSvg } from '../src/engine/svg';
import { normalizePath, parsePath, samplePath } from '../src/engine/svgpath';
import { LANGUAGES } from '../src/languages';
import { compareStroke, checkStrokes } from '../src/practice/strokeCheck';
import { pickVoice } from '../src/practice/speech';
import { buildQuiz } from '../src/practice/quiz';

const reg = registry();
const sr = strokeReg();
async function gen(text: string, patch: Partial<WorksheetConfig>) {
  const cfg = { ...DEFAULT_CONFIG, ...patch } as WorksheetConfig;
  await ensureFonts(reg, cfg);
  await ensureStrokes(sr, text, cfg);
  return generate(reg, text, cfg, sr);
}
const texts = (d: Awaited<ReturnType<typeof gen>>, page = 0) =>
  d.pages[page].items.filter((i): i is GlyphsPrim => i.type === 'glyphs' && !!i.text).map((i) => i.text);
const models = (d: Awaited<ReturnType<typeof gen>>) =>
  d.pages.flatMap((p) => p.items).filter((i) => i.type === 'glyphs' && i.opacity === 1 && i.scale > 0.02).length;

describe('SVG path normalising', () => {
  it('turns relative and smooth commands into absolute cubics', () => {
    expect(normalizePath('M10,10c1,2,3,4,5,6s7,8,9,10')).toBe('M10 10C11 12 13 14 15 16C17 18 22 24 24 26');
    expect(normalizePath('M0 0h10v5l-5 0z')).toBe('M0 0L10 0L10 5L5 5Z');
    expect(normalizePath('M0,0q10,10,20,0')).toBe('M0 0C6.67 6.67 13.33 6.67 20 0');
  });
  it('samples curves from start to end', () => {
    const pts = samplePath(parsePath('M0,0C0,10,10,10,10,0'), 4);
    expect(pts[0]).toEqual([0, 0]);
    expect(pts[pts.length - 1]).toEqual([10, 0]);
  });
});

describe('KanjiVG stroke data', () => {
  it('has the standard stroke counts', async () => {
    await sr.ensure('永水書あ学校日本き');
    const counts = Object.fromEntries([...'永水書あ学校日本き'].map((c) => [c, sr.get(c)?.paths.length]));
    expect(counts).toEqual({ 永: 5, 水: 4, 書: 10, あ: 3, 学: 8, 校: 10, 日: 4, 本: 5, き: 4 });
  });
  it('has a writing direction for every stroke (日: first stroke goes down)', async () => {
    await sr.ensure('日一');
    const s1 = sr.get('日')!.ends[0];
    expect(s1.end[1]).toBeGreaterThan(s1.start[1]);
    const one = sr.get('一')!.ends[0];
    expect(one.end[0]).toBeGreaterThan(one.start[0]); // left to right
  });
  it('returns nothing for characters it does not cover', async () => {
    await sr.ensure('A');
    expect(sr.get('A')).toBeNull();
  });
});

describe('stroke-order strips on worksheets', () => {
  it('draws one box per stroke, in preview and PDF', async () => {
    const d = await gen('永', { language: 'japanese', mode: 'character', strokeOrder: true });
    const paths = d.pages[0].items.filter((i) => i.type === 'path');
    expect(paths).toHaveLength(1 + 2 + 3 + 4 + 5); // cumulative strokes in 5 boxes
    expect(d.pages[0].items.filter((i) => i.type === 'circle')).toHaveLength(5);
    expect(pageToSvg(d.pages[0], reg)).toContain('<path d="M');
    const pdf = Buffer.from(await documentToPdf(d, reg));
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(d.warnings).toEqual([]);
  });
  it('also draws strips in Text mode, once per distinct character in the line', async () => {
    // パ(3) ン(2) を(3) 食(9) べ(3) ま(3) す(2) 。(1, KanjiVG has it); the repeated パ in パパ is drawn once.
    const d = await gen('パパンを食べます。 | パンをたべます。 | eat bread.', { language: 'japanese', mode: 'text', strokeOrder: true });
    const boxes = 3 + 2 + 3 + 9 + 3 + 3 + 2 + 1;
    expect(d.pages[0].items.filter((i) => i.type === 'circle')).toHaveLength(boxes);
    expect(d.warnings.join()).not.toMatch(/stroke-order/);
  });
  it('lines the strip and the reading up with the centred cell grid', async () => {
    const d = await gen('パンを食べます。 | パンをたべます。 | eat bread.', { language: 'japanese', mode: 'text', guide: 'square', strokeOrder: true, annotation: 'above' } as Partial<WorksheetConfig>);
    const items = d.pages[0].items;
    const rects = items.filter((i): i is Extract<typeof i, { type: 'rect' }> => i.type === 'rect');
    const strip = rects[0], grid = rects.filter((r) => r.w > strip.w * 1.5)[0];
    expect(strip.x).toBeCloseTo(grid.x, 1);
    const reading = items.find((i): i is GlyphsPrim => i.type === 'glyphs' && !!i.text && i.text.includes('eat bread'))!;
    expect(reading.glyphs[0].x).toBeGreaterThanOrEqual(grid.x - 1);
    expect(reading.glyphs[0].x).toBeLessThan(grid.x + 3);
  });
  it('sets kana readings as proportional running text, not full-width boxes', async () => {
    const d = await gen('パンを食べます。 | パンをたべます。 | eat bread.', { language: 'japanese', mode: 'text', annotation: 'above' } as Partial<WorksheetConfig>);
    const items = d.pages[0].items.filter((i): i is GlyphsPrim => i.type === 'glyphs');
    const kana = items.find((i) => i.text.startsWith('パンをたべます'))!;
    const xs = kana.glyphs.slice(0, 7).map((g) => g.x);
    const em = kana.scale * 1000; // Klee One has 1000 units per em
    const meanStep = (xs[6] - xs[0]) / 6;
    expect(meanStep).toBeLessThan(em * 0.97);
  });
  it('is off by default and never shown for Latin-script languages', async () => {
    expect((await gen('永', { language: 'japanese', mode: 'character' })).pages[0].items.some((i) => i.type === 'path')).toBe(false);
    expect(LANGUAGES.french.capabilities.strokeOrder.supported).toBe(false);
    const fr = await gen('é', { language: 'french', mode: 'character', strokeOrder: true });
    expect(fr.pages[0].items.some((i) => i.type === 'path')).toBe(false);
  });
  it('warns about characters without verified data instead of inventing strokes', async () => {
    const d = await gen('水Ａ', { language: 'japanese', mode: 'word', strokeOrder: true });
    expect(d.warnings.join()).toMatch(/No stroke-order guide for: Ａ/);
  });
});

describe('activities', () => {
  const ko = '학교 | hakgyo | school\n물 | mul | water\n사랑';
  it('recall: prompts from readings, no visible model, answer key at the end', async () => {
    const d = await gen(ko, { language: 'korean', mode: 'word', activity: 'recall' });
    const all = d.pages.flatMap((_, i) => texts(d, i));
    expect(all).toContain('1.  hakgyo  ·  school');
    expect(texts(d, 0).some((t) => /[학교물]/.test(t))).toBe(false); // no model or tracing copies on the sheet
    expect(texts(d, d.pages.length - 1)).toContain('Answer key');
    expect(d.warnings.join()).toMatch(/1 of 3 items have no reading or meaning/);
    expect(d.title).toBe('Korean · Words · Write from memory');
  });
  it('dictation: numbered blanks only; every item in the key', async () => {
    const d = await gen(ko, { language: 'korean', mode: 'word', activity: 'dictation' });
    expect(texts(d, 0)).toEqual(expect.arrayContaining(['1.', '2.', '3.']));
    expect(texts(d, 0).some((t) => /학교|물|사랑|hakgyo/.test(t))).toBe(false);
    const key = texts(d, d.pages.length - 1);
    expect(key).toEqual(expect.arrayContaining(['학교', '물', '사랑']));
  });
  it('recognition: the item once, with sound and meaning fields', async () => {
    const d = await gen('كِتَاب | kitāb | book', { language: 'arabic', mode: 'word', activity: 'recognition' });
    const t = texts(d, 0);
    expect(t).toEqual(expect.arrayContaining(['كِتَاب', 'Sound', 'Meaning']));
    expect(t.filter((x) => x === 'كِتَاب')).toHaveLength(1);
  });
  it('progressive: trace, copy and recall parts, with stroke strips only in the trace part', async () => {
    const d = await gen('水 | みず | water', { language: 'japanese', mode: 'word', activity: 'progressive', strokeOrder: true });
    const all = d.pages.flatMap((_, i) => texts(d, i));
    expect(all).toEqual(expect.arrayContaining(['1 · Trace', '2 · Copy', '3 · Write from memory', 'Answer key']));
    expect(d.pages.flatMap((p) => p.items).filter((i) => i.type === 'path')).toHaveLength(1 + 2 + 3 + 4);
  });
  it('trace stays exactly as before', async () => {
    const a = await gen('水', { language: 'japanese', mode: 'word' });
    const b = await gen('水', { language: 'japanese', mode: 'word', activity: 'trace' });
    expect(JSON.stringify(b.pages)).toBe(JSON.stringify(a.pages));
    expect(models(a)).toBeGreaterThan(0);
  });
  it('all activities lay out in every language without warnings or margin overflow', async () => {
    for (const [id, a] of Object.entries(LANGUAGES)) {
      const text = a.library.find((s) => s.category === 'Beginner vocabulary')!.lines;
      for (const activity of ['recall', 'recognition', 'dictation', 'progressive'] as const) {
        const d = await gen(text, { language: id as WorksheetConfig['language'], mode: 'word', activity });
        expect(d.warnings.filter((w) => !/no reading or meaning/.test(w)), `${id} ${activity}`).toEqual([]);
        for (const p of d.pages) for (const it of p.items) {
          if (it.type !== 'glyphs') continue;
          for (const g of it.glyphs) { expect(g.x).toBeGreaterThan(0); expect(g.x).toBeLessThan(p.width); }
        }
      }
    }
  });
});

describe('handwriting stroke check (order and direction only, not recognition)', () => {
  it('accepts strokes drawn in order and direction', async () => {
    await sr.ensure('十');
    const data = sr.get('十')!;
    const user = data.ends.map((e) => [e.start, e.end] as [number, number][]);
    const r = checkStrokes(data, user);
    expect(r.every((x) => x.ok)).toBe(true);
  });
  it('flags a reversed stroke and wrong order', async () => {
    const data = sr.get('十')!;
    const reversed = [[data.ends[0].end, data.ends[0].start], [data.ends[1].start, data.ends[1].end]] as [number, number][][];
    expect(checkStrokes(data, reversed)[0]).toMatchObject({ ok: false, issue: 'direction' });
    const swapped = [[data.ends[1].start, data.ends[1].end], [data.ends[0].start, data.ends[0].end]] as [number, number][][];
    expect(checkStrokes(data, swapped)[0].ok).toBe(false);
    expect(compareStroke(data.ends[0], [data.ends[0].start, data.ends[0].end]).ok).toBe(true);
    const vertFirstBackwards = [[data.ends[1].end, data.ends[1].start]] as [number, number][][];
    expect(checkStrokes(data, vertFirstBackwards)[0]).toMatchObject({ ok: false, issue: 'order', expected: 1, reversed: true });
  });
  it('reports a missing or extra stroke count', async () => {
    const data = sr.get('十')!;
    expect(checkStrokes(data, [[data.ends[0].start, data.ends[0].end]]).at(-1)).toMatchObject({ ok: false, issue: 'missing' });
  });
});

describe('speech voices', () => {
  const v = (lang: string, name = lang, local = true) => ({ lang, name, localService: local, default: false, voiceURI: name }) as SpeechSynthesisVoice;
  it('picks a voice for the language and region-insensitive tags', () => {
    expect(pickVoice([v('en-US'), v('ja-JP')], 'ja')?.lang).toBe('ja-JP');
    expect(pickVoice([v('he-IL')], 'he')?.lang).toBe('he-IL');
    expect(pickVoice([v('iw-IL')], 'he')?.lang).toBe('iw-IL'); // legacy Hebrew code
    expect(pickVoice([v('vi_VN')], 'vi')?.lang).toBe('vi_VN');
  });
  it('returns null rather than a wrong-language voice', () => {
    expect(pickVoice([v('en-US'), v('ar-SA')], 'fa')).toBeNull();
    expect(pickVoice([], 'am')).toBeNull();
  });
});

describe('recognition quiz', () => {
  const items = [
    { text: '학교', reading: 'hakgyo', meaning: 'school' }, { text: '물', reading: 'mul', meaning: 'water' },
    { text: '밥', reading: 'bap', meaning: 'rice' }, { text: '집', reading: 'jip', meaning: 'house' }, { text: '책', meaning: 'book' },
  ];
  it('builds four-option questions with the right answer among them', () => {
    const q = buildQuiz(items, 'native-to-meaning', 1);
    expect(q).toHaveLength(5);
    for (const x of q) { expect(x.options).toContain(x.answer); expect(new Set(x.options).size).toBe(x.options.length); expect(x.options.length).toBeLessThanOrEqual(4); }
    expect(q.find((x) => x.prompt === '학교')!.answer).toBe('school');
  });
  it('only asks what the data can answer', () => {
    const q = buildQuiz(items, 'native-to-reading', 1);
    expect(q.map((x) => x.prompt)).not.toContain('책');
    expect(buildQuiz(items, 'reading-to-native', 1).every((x) => items.some((i) => i.text === x.answer))).toBe(true);
  });
  it('is deterministic for a seed', () => {
    expect(buildQuiz(items, 'native-to-meaning', 7)).toEqual(buildQuiz(items, 'native-to-meaning', 7));
  });
});

describe('hiding pronunciation or meaning', () => {
  const line = 'पानी | Keep aspirated consonants distinct · pānī | water';
  const annotations = async (extra: Partial<WorksheetConfig>) => {
    const doc = await gen(line, { language: 'hindi', fontId: LANGUAGES.hindi.fonts[0].id, ...LANGUAGES.hindi.defaults, mode: 'word', ...extra });
    return doc.pages.flatMap((p) => p.items).filter((x): x is GlyphsPrim => x.type === 'glyphs' && !!x.text).map((x) => x.text).join(' ');
  };
  it('shows both by default', async () => {
    const t = await annotations({});
    expect(t).toContain('aspirated');
    expect(t).toContain('water');
  });
  it('leaves the pronunciation out and keeps the meaning', async () => {
    const t = await annotations({ showPronunciation: false });
    expect(t).not.toContain('aspirated');
    expect(t).toContain('water');
  });
  it('leaves the meaning out and keeps the pronunciation', async () => {
    const t = await annotations({ showMeaning: false });
    expect(t).toContain('aspirated');
    expect(t).not.toContain('water');
  });
  it('hides the pronunciation notes and keeps the transliteration', async () => {
    const t = await annotations({ showPronunciation: false });
    expect(t).not.toContain('aspirated');
    expect(t).toContain('pānī');
    expect(t).toContain('water');
  });
  it('hides the transliteration and keeps the pronunciation notes', async () => {
    const t = await annotations({ showTransliteration: false });
    expect(t).toContain('aspirated');
    expect(t).not.toContain('pānī');
  });
  it('reads the transliteration from the 5th field, or from an old "notes · transliteration" field', () => {
    expect(parseEntries('पानी | notes | water |  | pānī')[0]).toMatchObject({ reading: 'notes', meaning: 'water', translit: 'pānī' });
    expect(parseEntries('पानी | Keep it short. · pānī | water')[0]).toMatchObject({ reading: 'Keep it short.', translit: 'pānī' });
    expect(parseEntries('पानी | pānī | water')[0]).toMatchObject({ reading: 'pānī' });
  });
  it('writes a collection\'s pronunciation and transliteration into separate fields', () => {
    const e = { id: 'x', native: 'वह कहता है', pronunciation: 'Keep nasal vowels nasal.', transliteration: 'vah kahtā hai', english: 'He says', tags: [] };
    const text = entriesToWorksheetText([e]);
    expect(text).toBe('वह कहता है | Keep nasal vowels nasal. | He says |  | vah kahtā hai');
    expect(parseEntries(text)[0]).toMatchObject({ reading: 'Keep nasal vowels nasal.', translit: 'vah kahtā hai', meaning: 'He says' });
    expect(entriesToWorksheetText([{ id: 'y', native: 'पानी', transliteration: 'pānī', tags: [] }])).toBe('पानी |  |  |  | pānī');
  });
  it('keeps automatic romanisation when the typed reading is hidden', () => {
    const [u] = withoutHiddenNotes(buildUnits('ਘਰ | ghara | house', 'word', LANGUAGES.punjabi, { marks: 'show', dedupe: true, transliterate: true, showPronunciation: false }), { showPronunciation: false, showMeaning: true });
    expect(u).toMatchObject({ text: 'ਘਰ', auto: 'ghara', meaning: 'house' });
    expect(u.reading).toBeUndefined();
  });
});
