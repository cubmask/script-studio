import { describe, expect, it, beforeAll } from 'vitest';
import { registry } from './helpers';
import { DEFAULT_CONFIG, type LanguageId, type WorksheetConfig, type GlyphsPrim } from '../src/engine/types';
import { LANGUAGES, LANGUAGE_ORDER, UI_FONT } from '../src/languages';
import { generate } from '../src/engine/generate';
import { buildUnits } from '../src/engine/content';
import { MM, pageSize } from '../src/engine/layout';
import { romanizeKorean } from '../src/translit/korean';
import { romanizeKana } from '../src/translit/japanese';
import { romanizeAmharic, romanizeFidel } from '../src/translit/ethiopic';
import { LIBRARY } from '../src/library';
import { THAI_HIGH, THAI_LOW, THAI_MIDDLE } from '../src/library/thai';
import { AMHARIC_CORE } from '../src/library/amharic';

const reg = registry();
const cfgFor = (language: LanguageId, extra: Partial<WorksheetConfig> = {}): WorksheetConfig =>
  ({ ...DEFAULT_CONFIG, language, fontId: LANGUAGES[language].fonts[0].id, ...LANGUAGES[language].defaults, ...extra });
beforeAll(async () => {
  for (const id of LANGUAGE_ORDER) for (const f of LANGUAGES[id].fonts) await reg.load(f.file);
  await reg.load(UI_FONT);
});

describe('Korean Revised Romanization', () => {
  const cases: Record<string, string> = {
    안녕하세요: 'annyeonghaseyo', 감사합니다: 'gamsahamnida', 한국어: 'hangugeo', 학교: 'hakgyo', 읽다: 'ikda', 읽어: 'ilgeo',
    월요일: 'woryoil', 목요일: 'mogyoil', 일요일: 'iryoil', 신라: 'silla', 종로: 'jongno', 국민: 'gungmin', 독립: 'dongnip',
    백마: 'baengma', 설날: 'seollal', 좋아요: 'joayo', 좋다: 'jota', 괜찮아요: 'gwaenchanayo', 여덟: 'yeodeol',
    '잘 먹겠습니다': 'jal meokgetseumnida', '저는 학생이에요': 'jeoneun haksaengieyo', '한국어를 공부해요.': 'hangugeoreul gongbuhaeyo.',
  };
  for (const [k, v] of Object.entries(cases)) it(`${k} → ${v}`, () => expect(romanizeKorean(k)).toBe(v));
});

describe('Kana → Hepburn', () => {
  const cases: Record<string, string> = {
    ひらがな: 'hiragana', カタカナ: 'katakana', がっこう: 'gakkou', しゃしん: 'shashin', まっちゃ: 'matcha', コーヒー: 'kōhī',
    こんにちは: 'konnichiwa', きんようび: "kin'youbi", じゅう: 'juu', ほんや: "hon'ya", ティー: 'tī', ファン: 'fan',
  };
  for (const [k, v] of Object.entries(cases)) it(`${k} → ${v}`, () => expect(romanizeKana(k)).toBe(v));
  it('refuses to guess kanji', () => expect(romanizeKana('日本')).toBeNull());
  it('uses the supplied kana reading for kanji words', () => {
    const u = buildUnits('日本 | にほん | Japan', 'word', LANGUAGES.japanese, { marks: 'show', dedupe: true, transliterate: true });
    expect(u[0]).toMatchObject({ text: '日本', reading: 'にほん', meaning: 'Japan', auto: 'nihon' });
  });
});

describe('Amharic romanisation', () => {
  it('maps the seven orders', () => expect(['በ', 'ቡ', 'ቢ', 'ባ', 'ቤ', 'ብ', 'ቦ'].map((c) => romanizeFidel(c))).toEqual(['bä', 'bu', 'bi', 'ba', 'be', 'bə', 'bo']));
  it('reads laryngeal 1st order as a and drops word-final 6th-order ə', () => {
    expect(romanizeAmharic('ሰላም')).toBe('sälam');
    expect(romanizeAmharic('አማርኛ')).toBe('amarənya');
    expect(romanizeAmharic('ቤት')).toBe('bet');
  });
  it('handles labialised forms', () => expect(['ሏ', 'ቋ', 'ኳ', 'ጓ'].map((c) => romanizeFidel(c))).toEqual(['lwa', 'qwa', 'kwa', 'gwa']));
});

describe('diacritic controls', () => {
  const o = { dedupe: false } as const;
  it('Hebrew partial niqqud keeps only dagesh in בכפ and shin/sin dots', () => {
    const [u] = buildUnits('בְּבַקָּשָׁה', 'word', LANGUAGES.hebrew, { ...o, marks: 'partial' });
    expect(u.text).toBe('בּבקשׁה');
  });
  it('Hebrew progressive gives the pointed then the unpointed word', () => {
    expect(buildUnits('שָׁלוֹם | shalom', 'word', LANGUAGES.hebrew, { ...o, marks: 'progressive' }).map((u) => u.text)).toEqual(['שָׁלוֹם', 'שלום']);
  });
  it('Arabic partial keeps shadda and tanwīn only', () => {
    expect(buildUnits('شُكْرًا مُدَرِّس', 'word', LANGUAGES.arabic, { ...o, marks: 'partial' }).map((u) => u.text)).toEqual(['شكرًا', 'مدرّس']);
  });
  it('Vietnamese hides tone marks but keeps vowel-identity marks and đ', () => {
    expect(buildUnits('Đặng tiếng Việt ở', 'text', LANGUAGES.vietnamese, { ...o, marks: 'hide' })[0].text).toBe('Đăng tiêng Viêt ơ');
  });
  it('writes native digits on request', () => {
    expect(buildUnits('2026', 'word', LANGUAGES.persian, { ...o, marks: 'show', nativeDigits: true })[0].text).toBe('۲۰۲۶');
    expect(buildUnits('2026', 'word', LANGUAGES.arabic, { ...o, marks: 'show', nativeDigits: true })[0].text).toBe('٢٠٢٦');
    expect(buildUnits('2026', 'word', LANGUAGES.thai, { ...o, marks: 'show', nativeDigits: true })[0].text).toBe('๒๐๒๖');
  });
  it('never overwrites a user reading with the automatic one', () => {
    const [u] = buildUnits('학교 | hak-kyo (my note)', 'word', LANGUAGES.korean, { ...o, marks: 'show', transliterate: true });
    expect(u.reading).toBe('hak-kyo (my note)');
    expect(u.auto).toBe('hakgyo');
  });
});

describe('library inventories', () => {
  const count = (id: LanguageId, setId: string) => {
    const set = LIBRARY[id].find((s) => s.id === setId)!;
    return buildUnits(set.lines, 'character', LANGUAGES[id], { marks: 'show', dedupe: true }).length;
  };
  it('Thai classes: 9 middle + 11 high + 24 low = the 44 consonants', () => {
    expect([THAI_MIDDLE.length, THAI_HIGH.length, THAI_LOW.length]).toEqual([9, 11, 24]);
    expect(new Set([...THAI_MIDDLE, ...THAI_HIGH, ...THAI_LOW]).size).toBe(44);
    expect(count('thai', 'th-consonants')).toBe(44);
  });
  it('Amharic: 34 core families × 7 orders', () => {
    expect(AMHARIC_CORE).toHaveLength(34);
    expect(count('amharic', 'am-families')).toBe(238);
  });
  it('Japanese: 46 + 46 kana, 25 dakuten, 33 yōon', () => {
    expect(count('japanese', 'ja-hiragana')).toBe(46);
    expect(count('japanese', 'ja-katakana')).toBe(46);
    expect(LIBRARY.japanese.find((s) => s.id === 'ja-dakuten')!.lines.replace(/\s/g, '').length).toBe(25);
    expect(LIBRARY.japanese.find((s) => s.id === 'ja-yoon')!.lines.split('\n')).toHaveLength(33);
  });
  it('Korean: 14 + 10 + 5 + 11 jamo and the 140-syllable 가–하 grid', () => {
    expect(['ko-consonants', 'ko-vowels', 'ko-double', 'ko-compound'].map((s) => count('korean', s))).toEqual([14, 10, 5, 11]);
    expect(count('korean', 'ko-ga-row')).toBe(140);
  });
  it('Arabic 28, Persian 32, Hebrew 22, Vietnamese 29', () => {
    expect([count('arabic', 'ar-alphabet'), count('persian', 'fa-alphabet'), count('hebrew', 'he-alefbet'), count('vietnamese', 'vi-alphabet')]).toEqual([28, 32, 22, 29]);
  });
  it('every language has every library category except where noted', () => {
    // Shahmukhi is deliberately short: spelling varies, so only sets that can be stated confidently are included.
    for (const id of LANGUAGE_ORDER) expect(new Set(LIBRARY[id].map((s) => s.category)).size).toBeGreaterThanOrEqual(id === 'shahmukhi' ? 5 : 8);
  });
});

describe('every library set renders cleanly in both fonts', () => {
  for (const id of LANGUAGE_ORDER) {
    it(id, () => {
      for (const set of LIBRARY[id]) for (const f of LANGUAGES[id].fonts) {
        const cfg = cfgFor(id, { mode: set.mode, fontId: f.id, transliterate: true });
        const doc = generate(reg, set.lines, cfg);
        expect(doc.warnings, `${set.id} / ${f.file}`).toEqual([]);
        expect(doc.unitCount, set.id).toBeGreaterThan(0);
      }
    });
  }
});

describe('annotation placement', () => {
  const words = LANGUAGES.japanese.samples.word;
  const glyphTexts = (cfg: WorksheetConfig) => generate(reg, words, cfg).pages.flatMap((p) => p.items).filter((i): i is GlyphsPrim => i.type === 'glyphs').map((g) => g.text);
  it('above, below and beside print the reading; hidden does not', () => {
    for (const annotation of ['above', 'below', 'beside'] as const) expect(glyphTexts(cfgFor('japanese', { mode: 'word', annotation }))).toContain('にほんご  ·  Japanese language');
    expect(glyphTexts(cfgFor('japanese', { mode: 'word', annotation: 'none' }))).not.toContain('にほんご  ·  Japanese language');
  });
  it('answer key adds a page listing each item', () => {
    const plain = generate(reg, words, cfgFor('japanese', { mode: 'word', annotation: 'none' }));
    const keyed = generate(reg, words, cfgFor('japanese', { mode: 'word', annotation: 'key' }));
    expect(keyed.pages.length).toBe(plain.pages.length + 1);
    const last = keyed.pages.at(-1)!.items.filter((i): i is GlyphsPrim => i.type === 'glyphs').map((g) => g.text);
    expect(last).toContain('Answer key');
    expect(last).toContain('日本語');
  });
  it('beside keeps practice inside the margins for RTL and LTR', () => {
    for (const id of ['hebrew', 'korean'] as LanguageId[]) {
      const cfg = cfgFor(id, { mode: 'word', annotation: 'beside', transliterate: true });
      const doc = generate(reg, LANGUAGES[id].samples.word, cfg);
      const [W] = pageSize(cfg); const m = cfg.marginMm * MM;
      for (const it of doc.pages[0].items) if (it.type === 'glyphs') for (const g of it.glyphs) {
        expect(g.x).toBeGreaterThan(m - 3); expect(g.x).toBeLessThan(W - m + 1);
      }
    }
  });
  it('labels automatic romanisation in the footer', () => {
    const doc = generate(reg, '학교', cfgFor('korean', { mode: 'word', transliterate: true }));
    const texts = doc.pages[0].items.filter((i): i is GlyphsPrim => i.type === 'glyphs').map((g) => g.text);
    expect(texts).toContain('Romanisation: Revised Romanization (automatic)');
    expect(texts).toContain('hakgyo');
  });
});
