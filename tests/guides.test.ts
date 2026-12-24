import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { guideDir, registry, strokes as strokeReg } from './helpers';
import { DEFAULT_CONFIG, type GlyphsPrim, type WorksheetConfig } from '../src/engine/types';
import { ensureFonts, ensureStrokes, generate } from '../src/engine/generate';
import { pageSize } from '../src/engine/layout';
import { composeHangul, GUIDE_SCRIPTS, parseGuideFile } from '../src/engine/guides';
import { samplePath, parsePath } from '../src/engine/svgpath';
import { LANGUAGES } from '../src/languages';

const reg = registry();
const sr = strokeReg();
async function gen(text: string, patch: Partial<WorksheetConfig>) {
  const cfg = { ...DEFAULT_CONFIG, ...patch } as WorksheetConfig;
  await ensureFonts(reg, cfg);
  await ensureStrokes(sr, text, cfg, reg);
  return generate(reg, text, cfg, sr);
}
const labels = (d: Awaited<ReturnType<typeof gen>>, page = 0) =>
  d.pages[page].items.filter((i): i is GlyphsPrim => i.type === 'glyphs' && !!i.text && i.opacity === 1 && i.scale < 0.02);
const table = (id: string) => parseGuideFile(fs.readFileSync(path.join(guideDir, `${id}.txt`), 'utf8'));

const HINDI = 'कल शाम हमारे घर मेहमान आए थे। उनके आने से पहले मेरी बहन ने कमरे की सफ़ाई की। मैंने किताबें रखीं और माँ के साथ खाना बनाया। जब दरवाज़ा खुला, तो बाहर बहुत ठंडी हवा थी।';

describe('long readings wrap instead of running off the page', () => {
  it('gives each wrapped line of a text its own romanisation', async () => {
    const d = await gen(HINDI, { language: 'hindi', mode: 'text', transliterate: true });
    const [W] = pageSize({ ...DEFAULT_CONFIG });
    const all = d.pages.flatMap((_, i) => labels(d, i)).filter((l) => /^[a-z]/u.test(l.text) && l.scale < 0.008);
    expect(all.length).toBeGreaterThan(2);
    // Each reading starts where its line does, and the first one is the first line's words only.
    expect(all[0].text.startsWith('kala śāma hamāre')).toBe(true);
    expect(all[0].text).not.toContain('pahale');
    for (const l of all) expect(l.glyphs[l.glyphs.length - 1].x).toBeLessThan(W - DEFAULT_CONFIG.marginMm * 72 / 25.4);
  });
  it('wraps a typed reading that is wider than the line onto several lines', async () => {
    const reading = 'kal shām hamāre ghar mehmān āe the. unke āne se pahle merī bahan ne kamre kī safāī kī. maĩne kitābẽ rakhī̃ aur mā̃ ke sāth khānā banāyā. jab darvāzā khulā, to bāhar bahut ṭhaṇḍī havā thī.';
    const d = await gen(`${HINDI} | ${reading}`, { language: 'hindi', mode: 'text' });
    const [W] = pageSize({ ...DEFAULT_CONFIG });
    const lines = labels(d).filter((l) => /^[a-z]/u.test(l.text) && l.scale < 0.008);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.map((l) => l.text).join(' ')).toBe(reading);
    for (const l of lines) expect(l.glyphs[l.glyphs.length - 1].x).toBeLessThan(W - 30);
    // Lines stack downwards without overlapping.
    expect(lines[1].glyphs[0].y).toBeGreaterThan(lines[0].glyphs[0].y + 5);
  });
});

describe('writing guides for non-Latin scripts', () => {
  const inventories: Record<string, string> = {
    hebr: 'אבגדהוזחטיכךלמםנןסעפףצץקרשת',
    grek: 'αβγδεζηθικλμνξοπρσςτυφχψωΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩάέήίόύώϊϋΐΰ',
    cyrl: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя',
    arab: 'ابتثجحخدذرزسشصضطظعغفقكلمنهويءةىآأإؤئپچژگکیٹڈڑںھہے',
    thai: 'กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮะาำิีึืุูเแโใไั็่้๊๋์',
    deva: 'अआइईउऊऋएऐओऔकखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहािीुूृेैोौंँः़्',
    guru: 'ੳਅੲਸਹਕਖਗਘਙਚਛਜਝਞਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜਆਇਈਉਊਏਐਓਔਾਿੀੁੂੇੈੋੌਂੰੱ਼੍',
    ethi: 'ሀለሐመሠረሰሸቀበቨተቸኀነኘአከኸወዐዘዠየደጀገጠጨጰጸፀፈፐሁሂሄሉሊሌ',
    hang: 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',
  };
  for (const g of GUIDE_SCRIPTS) {
    it(`${g.id}: covers its letters, with every stroke inside the box`, () => {
      const t = table(g.id);
      const missing = [...inventories[g.id]].filter((c) => !t[c]?.length);
      expect(missing).toEqual([]);
      for (const [ch, paths] of Object.entries(t)) {
        for (const d of paths) {
          const pts = samplePath(parsePath(d), 6);
          expect(pts.length, `${ch} has an empty stroke`).toBeGreaterThan(1);
          for (const [x, y] of pts) {
            expect(x, ch).toBeGreaterThanOrEqual(-1); expect(x, ch).toBeLessThanOrEqual(110);
            expect(y, ch).toBeGreaterThanOrEqual(-1); expect(y, ch).toBeLessThanOrEqual(110);
          }
        }
      }
    });
  }
  it('builds Hangul syllables from their jamo in order', () => {
    const t = table('hang');
    expect(composeHangul(t, '가')).toHaveLength(1 + 2);
    expect(composeHangul(t, '한')).toHaveLength(3 + 2 + 1); // ㅎ ㅏ ㄴ
    expect(composeHangul(t, '읽')).toHaveLength(1 + 1 + 4); // ㅇ ㅣ ㄺ (ㄹ + ㄱ)
    expect(composeHangul(t, 'A')).toBeNull();
  });
  it('every non-Latin language offers the strip; Latin-script ones do not', () => {
    for (const id of ['hebrew', 'arabic', 'persian', 'urdu', 'shahmukhi', 'thai', 'hindi', 'punjabi', 'amharic', 'korean', 'greek', 'russian', 'japanese', 'mandarin'] as const) {
      expect(LANGUAGES[id].capabilities.strokeOrder.supported, id).toBe(true);
    }
    for (const id of ['french', 'vietnamese', 'turkish', 'swahili'] as const) expect(LANGUAGES[id].capabilities.strokeOrder.supported, id).toBe(false);
  });
  it('draws a strip with the faint letter behind it, and no warnings, for each script', async () => {
    const words: [WorksheetConfig['language'], string][] = [
      ['hebrew', 'שלום'], ['arabic', 'مرحبا'], ['persian', 'گل'], ['urdu', 'ٹوپی'], ['thai', 'สวัสดี'], ['hindi', 'नमस्ते'],
      ['punjabi', 'ਪੰਜਾਬ'], ['amharic', 'ሰሉ'], ['korean', '한국어'], ['greek', 'Γειά'], ['russian', 'Привет'],
    ];
    for (const [language, w] of words) {
      const d = await gen(w, { language, mode: 'word', strokeOrder: true });
      const items = d.pages[0].items;
      expect(items.filter((i) => i.type === 'path').length, language).toBeGreaterThan(3);
      if (language !== 'korean') expect(items.some((i) => i.type === 'glyphs' && i.opacity < 0.2 && i.style === 'fill' && !i.text), language).toBe(true);
      expect(d.warnings, language).toEqual([]);
    }
  });
  it('runs the strip from the right for right-to-left scripts', async () => {
    const d = await gen('של', { language: 'hebrew', mode: 'word', strokeOrder: true });
    const circles = d.pages[0].items.filter((i): i is Extract<typeof i, { type: 'circle' }> => i.type === 'circle');
    // ש (2 strokes) comes first, so its boxes are the right-most ones.
    expect(circles[0].cx).toBeGreaterThan(circles[circles.length - 1].cx);
  });
  it('says which letters have no guide instead of guessing', async () => {
    const d = await gen('ላም', { language: 'amharic', mode: 'word', strokeOrder: true });
    expect(d.warnings.join()).toMatch(/No stroke-order guide for: ላ ም/u);
  });
});
