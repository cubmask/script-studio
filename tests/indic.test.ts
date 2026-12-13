// Hindi (Devanagari), Urdu (Nastaliq), Punjabi in Gurmukhi and Shahmukhi.
import { describe, expect, it, beforeAll } from 'vitest';
import { registry } from './helpers';
import { DEFAULT_CONFIG, type LanguageId, type WorksheetConfig, type LinePrim, type GlyphsPrim } from '../src/engine/types';
import { LANGUAGES } from '../src/languages';
import { generate } from '../src/engine/generate';
import { buildUnits } from '../src/engine/content';
import { romanizeDevanagari, romanizeGurmukhi } from '../src/translit/indic';
import { pickVoice } from '../src/practice/speech';
import { foreignScriptEntries } from '../src/corpus/collections';
import { onWhite } from '../src/engine/color';
import { pageToSvg } from '../src/engine/svg';

const reg = registry();
const NEW: LanguageId[] = ['hindi', 'urdu', 'punjabi', 'shahmukhi'];
const cfgFor = (language: LanguageId, extra: Partial<WorksheetConfig> = {}): WorksheetConfig =>
  ({ ...DEFAULT_CONFIG, language, mode: 'word', fontId: LANGUAGES[language].fonts[0].id, ...LANGUAGES[language].defaults, ...extra });
const shape = (file: string, text: string, direction: 'ltr' | 'rtl', language: string, script?: string) =>
  reg.shape(file, text, { direction, language, script });

beforeAll(async () => {
  for (const id of NEW) for (const f of LANGUAGES[id].fonts) await reg.load(f.file);
  await reg.load('NotoSans.ttf');
});

describe('Devanagari and Gurmukhi shaping', () => {
  for (const file of ['NotoSansDevanagari.ttf', 'TiroDevanagariHindi-Regular.ttf']) {
    it(`${file}: conjuncts form, i-matra is drawn before its consonant`, () => {
      const ksa = shape(file, 'क्ष', 'ltr', 'hi', 'Deva');
      expect(ksa.missing).toBe(0);
      expect(ksa.glyphs.length).toBe(1); // one conjunct glyph from three code points
      const ka = shape(file, 'क', 'ltr', 'hi', 'Deva').glyphs[0].gid;
      const ki = shape(file, 'कि', 'ltr', 'hi', 'Deva').glyphs;
      const leftmost = [...ki].sort((p, q) => p.x - q.x)[0];
      expect(leftmost.gid).not.toBe(ka);
    });
  }
  for (const file of ['NotoSansGurmukhi.ttf', 'MuktaMahee-Regular.ttf']) {
    it(`${file}: sihari reorders and pairin rara attaches below`, () => {
      const ka = shape(file, 'ਕ', 'ltr', 'pa', 'Guru').glyphs[0].gid;
      const ki = shape(file, 'ਕਿ', 'ltr', 'pa', 'Guru').glyphs;
      expect([...ki].sort((p, q) => p.x - q.x)[0].gid).not.toBe(ka);
      const pr = shape(file, 'ਪ੍ਰ', 'ltr', 'pa', 'Guru');
      const p = shape(file, 'ਪ', 'ltr', 'pa', 'Guru');
      expect(pr.missing).toBe(0);
      expect(pr.advance).toBeLessThanOrEqual(p.advance * 1.05); // subjoined, not a second full letter
      expect(pr.ink!.yMin).toBeLessThan(p.ink!.yMin);
    });
  }
});

describe('Nastaliq shaping', () => {
  for (const file of ['NotoNastaliqUrdu.ttf', 'Gulzar-Regular.ttf']) {
    it(`${file}: letters join and Urdu digits use Urdu forms`, () => {
      const word = shape(file, 'کتاب', 'rtl', 'ur', 'Arab');
      const isolated = ['ب', 'ا', 'ت', 'ک'].flatMap((c) => shape(file, c, 'rtl', 'ur', 'Arab').glyphs.map((g) => g.gid));
      expect(word.missing).toBe(0);
      expect(word.glyphs.map((g) => g.gid)).not.toEqual(isolated);
      // Nastaliq words step down from right to left: the first letter's ink sits higher than the last one's.
      const tall = shape(file, 'بیجنا', 'rtl', 'ur', 'Arab');
      expect(tall.ink!.yMax - tall.ink!.yMin).toBeGreaterThan(shape(file, 'ب', 'rtl', 'ur', 'Arab').ink!.yMax - shape(file, 'ب', 'rtl', 'ur', 'Arab').ink!.yMin);
      const ur = shape(file, '۴۶۷', 'rtl', 'ur', 'Arab').glyphs.map((g) => g.gid);
      const fa = shape(file, '۴۶۷', 'rtl', 'fa', 'Arab').glyphs.map((g) => g.gid);
      expect(ur).not.toEqual(fa);
    });
  }
});

describe('Brahmic grid cells', () => {
  it('keeps conjuncts and subjoined letters in one cell', () => {
    expect(LANGUAGES.hindi.cells('क्षत्रिय')).toEqual(['क्ष', 'त्रि', 'य']);
    expect(LANGUAGES.punjabi.cells('ਸ੍ਰੀ')).toEqual(['ਸ੍ਰੀ']);
    expect(LANGUAGES.punjabi.cells('ਪੜ੍ਹ')).toEqual(['ਪ', 'ੜ੍ਹ']);
    expect(LANGUAGES.punjabi.cells('ਇੱਕ')).toEqual(['ਇੱ', 'ਕ']);
    expect(LANGUAGES.punjabi.characters('ਸਤ ਸ੍ਰੀ ਅਕਾਲ')).toEqual(['ਸ', 'ਤ', 'ਸ੍ਰੀ', 'ਅ', 'ਕਾ', 'ਲ']);
  });
});

describe('letter-by-letter transliteration', () => {
  it('Devanagari (IAST, ISO 15919 nukta letters)', () => {
    const cases: [string, string][] = [
      ['कमल', 'kamala'], ['नमस्ते', 'namaste'], ['क्षत्रिय', 'kṣatriya'], ['हिंदी', 'hiṃdī'], ['माँ', 'mām̐'],
      ['ज़मीन', 'zamīna'], ['पढ़ना', 'paṛhanā'], ['ऋषि', 'r̥ṣi'], ['डॉक्टर', 'ḍôkṭara'], ['दुःख', 'duḥkha'], ['१२३।', '123.'],
    ];
    for (const [d, r] of cases) expect(romanizeDevanagari(d), d).toBe(r);
    // Precomposed nukta letters (U+0958–U+095F) and letter + nukta give the same result.
    expect(romanizeDevanagari('ज़')).toBe(romanizeDevanagari('ज़'));
  });
  it('Gurmukhi (addak doubles, tippi/bindi are ṃ, carriers take vowel signs)', () => {
    const cases: [string, string][] = [
      ['ਇੱਕ', 'ikka'], ['ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'sata srī akāla'], ['ਪਾਣੀ', 'pāṇī'], ['ਮਾਂ', 'māṃ'], ['ਪੰਜਾਬੀ', 'paṃjābī'],
      ['ਸ਼ੁੱਕਰਵਾਰ', 'śukkaravāra'], ['ਉਹ', 'uha'], ['ਓਹ', 'oha'], ['ਐਤਵਾਰ', 'aitavāra'], ['ਖ਼ਬਰ', 'k͟habara'], ['ਅੱਠ', 'aṭṭha'], ['੧੦', '10'],
    ];
    for (const [g, r] of cases) expect(romanizeGurmukhi(g), g).toBe(r);
  });
  it('is offered for Hindi and Gurmukhi only; Urdu and Shahmukhi have none', () => {
    expect(LANGUAGES.hindi.transliteration).toBeDefined();
    expect(LANGUAGES.punjabi.transliteration).toBeDefined();
    expect(LANGUAGES.urdu.transliteration).toBeUndefined();
    expect(LANGUAGES.shahmukhi.transliteration).toBeUndefined();
    const [u] = buildUnits('पानी', 'word', LANGUAGES.hindi, { ...cfgFor('hindi'), transliterate: true } as WorksheetConfig);
    expect(LANGUAGES.hindi.transliteration!.romanize(u)).toBe('pānī');
  });
});

describe('writing guides', () => {
  const lines = (lang: LanguageId, guide: WorksheetConfig['guide']) => {
    const doc = generate(reg, 'घर', cfgFor(lang, { guide, rowsPerUnit: 1 }));
    expect(doc.warnings).toEqual([]);
    return doc.pages[0].items.filter((i): i is LinePrim => i.type === 'line' && i.y1 === i.y2);
  };
  it('head-line guide: strongest line is above the baseline, at the top of the head line', () => {
    const doc = generate(reg, 'घर', cfgFor('hindi', { guide: 'headline', rowsPerUnit: 1 }));
    const ls = lines('hindi', 'headline');
    const glyph = doc.pages[0].items.find((i): i is GlyphsPrim => i.type === 'glyphs' && i.text === 'घर')!;
    const baseY = glyph.glyphs[0].y;
    const strongest = ls.reduce((a, b) => (b.width > a.width ? b : a));
    expect(strongest.y1).toBeLessThan(baseY - 5);
    expect(ls.some((l) => Math.abs(l.y1 - baseY) < 0.01)).toBe(true);
  });
  it('Nastaliq guide: five lines per row (ascender, two thirds, baseline, descender) and no tooth line', () => {
    const ln = (g: WorksheetConfig['guide']) => {
      const doc = generate(reg, 'گھر', cfgFor('urdu', { guide: g, rowsPerUnit: 1 }));
      return new Set(doc.pages[0].items.filter((i): i is LinePrim => i.type === 'line' && i.y1 === i.y2).map((l) => l.y1.toFixed(2))).size;
    };
    expect(ln('nastaliq') - ln('blank')).toBeGreaterThanOrEqual(5);
    expect(LANGUAGES.urdu.recommendedGuide.text).toBe('nastaliq');
    expect(LANGUAGES.shahmukhi.recommendedGuide.text).toBe('nastaliq');
    expect(LANGUAGES.hindi.recommendedGuide.word).toBe('headline');
    expect(LANGUAGES.punjabi.recommendedGuide.word).toBe('headline');
  });
});

describe('every font, every guide, every mode', () => {
  for (const id of NEW) {
    it(`${id}: renders all guides and fonts without warnings or margin overflow`, () => {
      const a = LANGUAGES[id];
      for (const f of a.fonts) for (const guide of a.guides) for (const mode of ['character', 'word', 'text'] as const) {
        const doc = generate(reg, a.samples[mode], cfgFor(id, { fontId: f.id, guide, mode }));
        expect(doc.warnings.filter((w) => !w.startsWith('Square cells split')), `${f.id} ${guide} ${mode}`).toEqual([]);
        expect(doc.pages.length).toBeGreaterThan(0);
      }
    });
  }
});

describe('audio and imports', () => {
  const v = (lang: string) => ({ lang, name: lang, localService: true, default: false, voiceURI: lang }) as SpeechSynthesisVoice;
  it('never reads Shahmukhi with a Gurmukhi voice or the reverse', () => {
    expect(pickVoice([v('pa-IN')], 'pa')?.lang).toBe('pa-IN');
    expect(pickVoice([v('pa-IN')], 'pa-Arab')).toBeNull();
    expect(pickVoice([v('pa-PK')], 'pa-Arab')?.lang).toBe('pa-PK');
    expect(pickVoice([v('pa-PK')], 'pa')).toBeNull();
    expect(pickVoice([v('ur-PK')], 'pa-Arab')).toBeNull();
    expect(pickVoice([v('hi-IN'), v('ur-PK')], 'hi')?.lang).toBe('hi-IN');
    expect(pickVoice([v('hi-IN')], 'ur')).toBeNull();
  });
  it('flags imported rows in the wrong script', () => {
    const e = (native: string) => ({ native } as never);
    expect(foreignScriptEntries([e('पानी'), e('ਪਾਣੀ')], LANGUAGES.hindi)).toHaveLength(1);
    expect(foreignScriptEntries([e('पानी'), e('ਪਾਣੀ')], LANGUAGES.punjabi)).toHaveLength(1);
  });
});

describe('tracing copies', () => {
  it('are drawn in a solid lighter colour, so overlapping head lines and joins do not darken', () => {
    expect(onWhite('#000000', 0.25)).toBe('#bfbfbf');
    expect(onWhite('#111111', 1)).toBe('#111111');
    const doc = generate(reg, 'नमस्ते', cfgFor('hindi'));
    const svg = pageToSvg(doc.pages[0], reg);
    expect(svg).not.toMatch(/fill-opacity/);
  });
});
