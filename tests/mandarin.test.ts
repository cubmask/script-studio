import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, beforeAll } from 'vitest';
import { registry, strokes, fontDir } from './helpers';
import { DEFAULT_CONFIG, type GlyphsPrim, type WorksheetConfig } from '../src/engine/types';
import { ensureFonts, ensureStrokes, generate } from '../src/engine/generate';
import { buildUnits } from '../src/engine/content';
import { documentToPdf } from '../src/engine/pdf';
import { parsePath, smoothPolyline } from '../src/engine/svgpath';
import { LANGUAGES } from '../src/languages';
import { isPinyin, romanizeHanzi } from '../src/translit/pinyin';
import { pickVoice } from '../src/practice/speech';
import { checkStrokes } from '../src/practice/strokeCheck';
import { parseDelimited } from '../src/corpus/csv';
import { autoMap } from '../src/corpus/mapping';
import { entryKind } from '../src/corpus/anki';

const zh = LANGUAGES.mandarin;
const reg = registry();
const sr = strokes('zh');
async function gen(text: string, patch: Partial<WorksheetConfig>) {
  const cfg = { ...DEFAULT_CONFIG, language: 'mandarin', ...patch } as WorksheetConfig;
  await ensureFonts(reg, cfg);
  await ensureStrokes(sr, text, cfg);
  return generate(reg, text, cfg, sr);
}
beforeAll(async () => { for (const f of zh.fonts) await reg.load(f.file); });

describe('pinyin', () => {
  it.each([
    ['我在学习中文。', 'wǒ zài xuéxí zhōngwén.'],
    ['银行', 'yínháng'], ['行', 'xíng'], ['音乐', 'yīnyuè'], ['快乐', 'kuàilè'],
    ['重庆', 'chóngqìng'], ['西安', "xī'ān"], ['女儿', "nǚ'ér"], ['绿色', 'lǜsè'],
    ['谢谢', 'xièxie'], ['謝謝', 'xièxie'], ['朋友', 'péngyou'], ['对不起', 'duìbuqǐ'],
    ['你好', 'nǐ hǎo'], ['不是', 'bù shì'], ['一点儿', 'yīdiǎnr'], ['这儿', 'zhèr'], ['了', 'le'],
    ['他跑得很快', 'tā pǎo de hěn kuài'], ['我得走了', 'wǒ děi zǒu le'], ['三个人', 'sān gè rén'], ['很', 'hěn'], ['他们都很喜欢', 'tāmen dōu hěn xǐhuan'],
    ['他说：“你好！”', 'tā shuō: "nǐ hǎo!"'], ['我用iPhone 3。', 'wǒ yòng iPhone 3.'],
  ])('%s → %s', (t, p) => expect(romanizeHanzi(t)).toBe(p));
  it('has nothing to say about text without Chinese characters', () => expect(romanizeHanzi('hello 3')).toBeNull());
  it('agrees with every reading typed in the learning sets', () => {
    const flat = (t: string) => t.toLowerCase().replace(/[\s'.?]/g, '');
    for (const set of zh.library) {
      if (set.id === 'zh-strokes' || set.id === 'zh-simp-trad') continue; // stroke names; pairs share one reading
      for (const line of set.lines.split('\n')) {
        const [t, r] = line.split('|').map((x) => x.trim());
        if (r) expect(flat(romanizeHanzi(t)!), `${set.id} ${t}`).toBe(flat(r));
      }
    }
  });
  it('lets typed pinyin win and never prints it twice', () => {
    const on = { marks: 'show' as const, dedupe: true, transliterate: true };
    expect(buildUnits('行 | háng | row', 'word', zh, on)[0].auto).toBeUndefined();
    expect(buildUnits('行 | háng | row', 'word', zh, { ...on, showPronunciation: false })[0].auto).toBe('háng');
    expect(buildUnits('行 | say it slowly | row', 'word', zh, on)[0].auto).toBe('xíng');
    expect(isPinyin('Nǐ jiào shénme míngzi?')).toBe(true);
    expect(isPinyin('a note')).toBe(false);
  });
});

describe('Chinese stroke data', () => {
  it('has the standard stroke counts, Simplified and Traditional', async () => {
    const want = { 永: 5, 水: 4, 我: 7, 国: 8, 國: 11, 学: 8, 们: 5, 马: 3, 馬: 10, 龙: 5 } as Record<string, number>;
    await sr.ensure(Object.keys(want).join(''));
    expect(Object.fromEntries(Object.keys(want).map((c) => [c, sr.get(c)?.paths.length]))).toEqual(want);
    expect(sr.get('永')!.source).toBe('hanzi');
  });
  it('is not the Japanese data: 必 starts with the left dot in China and the middle one in Japan', async () => {
    const ja = strokes();
    await Promise.all([ja.ensure('必'), sr.ensure('必')]);
    expect(sr.get('必')!.ends[0].start[0]).toBeLessThan(ja.get('必')!.ends[0].start[0]);
  });
  it('stays in the box, and a correct attempt passes the stroke check', async () => {
    await sr.ensure('永');
    const d = sr.get('永')!;
    for (const e of d.ends) for (const v of [...e.start, ...e.end]) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThan(109); }
    expect(checkStrokes(d, d.ends.map((e) => [e.start, e.end])).every((v) => v.ok)).toBe(true);
  });
  it('covers every character in the learning sets that has strokes to teach', async () => {
    const chars = [...new Set([...zh.library.map((s) => s.lines.replace(/\|.*$/gm, '')).join('')])].filter((c) => /\p{Script=Han}/u.test(c));
    await sr.ensure(chars.join(''));
    expect(chars.filter((c) => !sr.get(c))).toEqual([]);
  });
  it('smooths curves through the source points but keeps corners sharp', () => {
    const s = smoothPolyline(parsePath('M0 0L10 0L10 10'));
    expect(s[1]).toEqual({ c: 'C', x1: 10 / 3, y1: 0, x2: 10 - 10 / 3, y2: 0, x: 10, y: 0 });
    const two = parsePath('M0 0L10 0');
    expect(smoothPolyline(two)).toBe(two);
  });
});

describe('Mandarin worksheets', () => {
  it('both fonts cover the learning sets', () => {
    const all = zh.library.map((s) => s.lines.replace(/\|.*$/gm, '')).join('') + Object.values(zh.samples).join('').replace(/\|.*$/gm, '');
    for (const f of zh.fonts) expect([...new Set(all)].filter((c) => !reg.covers(f.file, c)), f.file).toEqual([]);
  });
  it('prints one stroke box per stroke, with pinyin, and makes a PDF', async () => {
    const d = await gen('永', { mode: 'character', strokeOrder: true, transliterate: true });
    expect(d.pages[0].items.filter((i) => i.type === 'circle')).toHaveLength(5);
    expect(d.pages[0].items.some((i) => i.type === 'glyphs' && (i as GlyphsPrim).text === 'yǒng')).toBe(true);
    expect(d.warnings).toEqual([]);
    expect(Buffer.from(await documentToPdf(d, reg)).subarray(0, 5).toString()).toBe('%PDF-');
  });
  it('segments running text into words', () => expect(zh.words('我在学习中文。')).toEqual(['我', '在', '学习', '中文']));
  it('imports a Hanzi / Pinyin / English file', () => {
    const rows = parseDelimited(fs.readFileSync(path.join(fontDir, '..', '..', 'tests', 'fixtures', 'mandarin.csv'), 'utf8'), ',');
    const m = autoMap(rows[0]);
    expect([m.native, m.transliteration, m.english]).toEqual([0, 1, 2]);
    expect(entryKind('学校', zh)).toBe('word');
    expect(entryKind('我是学生。', zh)).toBe('sentence');
  });
  it('never reads Mandarin with a Cantonese voice', () => {
    const v = (lang: string) => ({ lang, name: lang, localService: true, default: false, voiceURI: lang }) as SpeechSynthesisVoice;
    expect(pickVoice([v('zh-HK'), v('zh-TW'), v('zh-CN')], 'zh-CN')?.lang).toBe('zh-CN');
    expect(pickVoice([v('zh-HK'), v('cmn-CN')], 'zh-CN')?.lang).toBe('cmn-CN');
    expect(pickVoice([v('zh-HK'), v('zh-Hant-HK')], 'zh-CN')).toBeNull();
  });
});
