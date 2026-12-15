// The 21 alphabetic languages (Latin, Cyrillic, Greek) and the region-grouped language picker.
import { describe, expect, it, beforeAll } from 'vitest';
import { registry } from './helpers';
import { DEFAULT_CONFIG, type LanguageId, type WorksheetConfig } from '../src/engine/types';
import { LANGUAGES, LANGUAGE_ORDER, LANGUAGE_REGIONS } from '../src/languages';
import { LIBRARY } from '../src/library';
import { generate } from '../src/engine/generate';
import { buildUnits } from '../src/engine/content';
import { romanizeGreek, romanizeRussian } from '../src/translit/alphabetic';
import { pickVoice } from '../src/practice/speech';
import { foreignScriptEntries } from '../src/corpus/collections';

const reg = registry();
const NEW: LanguageId[] = ['french', 'italian', 'german', 'spanish', 'portuguese', 'swedish', 'danish', 'hungarian', 'romanian', 'polish',
  'russian', 'greek', 'turkish', 'indonesian', 'tagalog', 'swahili', 'somali', 'yoruba', 'twi', 'xhosa', 'zulu'];
const cfgFor = (language: LanguageId, extra: Partial<WorksheetConfig> = {}): WorksheetConfig =>
  ({ ...DEFAULT_CONFIG, language, mode: 'word', fontId: LANGUAGES[language].fonts[0].id, ...LANGUAGES[language].defaults, ...extra });
const opts = { marks: 'show' as const, dedupe: true };

beforeAll(async () => {
  for (const id of NEW) for (const f of LANGUAGES[id].fonts) await reg.load(f.file);
  await reg.load('NotoSans.ttf');
});

describe('language picker regions', () => {
  it('lists every language exactly once', () => {
    expect([...LANGUAGE_ORDER].sort()).toEqual(Object.keys(LANGUAGES).sort());
    expect(new Set(LANGUAGE_ORDER).size).toBe(LANGUAGE_ORDER.length);
    expect(LANGUAGE_ORDER).toHaveLength(33);
  });
  it('places languages in the expected regions', () => {
    const regionOf = (id: LanguageId) => LANGUAGE_REGIONS.find((r) => r.languages.includes(id))!.region;
    expect(regionOf('greek')).toBe('Europe');
    expect(regionOf('turkish')).toBe('Middle East');
    expect(regionOf('urdu')).toBe('South Asia');
    expect(regionOf('tagalog')).toBe('Southeast Asia');
    expect(regionOf('yoruba')).toBe('West Africa');
    expect(regionOf('portuguese')).toBe('Americas');
  });
});

describe('alphabet inventories', () => {
  const count = (id: LanguageId, suffix: string, mode: 'character' | 'word' = 'character') => {
    const set = LIBRARY[id].find((s) => s.id.endsWith(`-${suffix}`))!;
    return buildUnits(set.lines, mode, LANGUAGES[id], opts).length;
  };
  it('letter counts match each official alphabet', () => {
    const got = Object.fromEntries((['french', 'german', 'spanish', 'italian', 'portuguese', 'swedish', 'danish', 'polish', 'romanian', 'turkish', 'russian', 'greek', 'twi', 'hungarian'] as LanguageId[])
      .map((id) => [id, count(id, 'alphabet')]));
    expect(got).toEqual({ french: 26, german: 30, spanish: 27, italian: 21, portuguese: 26, swedish: 29, danish: 29, polish: 32, romanian: 31, turkish: 29, russian: 33, greek: 24, twi: 22, hungarian: 35 });
  });
  it('alphabets with letter pairs keep the pairs as one item', () => {
    expect(count('hungarian', 'full-alphabet', 'word')).toBe(44);
    expect(count('tagalog', 'filipino-alphabet', 'word')).toBe(28);
    expect(count('yoruba', 'abidi', 'word')).toBe(25);
    expect(count('tagalog', 'abakada-20-native-letters', 'word')).toBe(20);
  });
  it('capitals follow each language: Turkish İ, German ẞ', () => {
    const caps = (id: LanguageId) => LIBRARY[id].find((s) => s.id.endsWith('-capitals'))!.lines;
    expect(caps('turkish')).toContain('İ');
    expect(caps('turkish').split(' ')).toHaveLength(29);
    expect(caps('german')).toContain('ẞ');
    expect(caps('greek')).toContain('Ω');
    expect(caps('russian')).toContain('Ё');
  });
});

describe('input handling', () => {
  it('keeps letters with stacked marks in one cell (Yoruba ọ̀, Vietnamese-style stacking)', () => {
    expect(LANGUAGES.yoruba.cells('ọ̀rẹ́')).toEqual(['ọ̀', 'r', 'ẹ́']);
    expect(LANGUAGES.yoruba.characters('Ọ̀kan')).toHaveLength(4);
  });
  it('splits words but keeps apostrophes and hyphens', () => {
    expect(LANGUAGES.french.words("J'aime l'eau, peut-être.")).toEqual(["J'aime", "l'eau", 'peut-être']);
    expect(LANGUAGES.swahili.words("ng'ombe na mbuzi")).toEqual(["ng'ombe", 'na', 'mbuzi']);
  });
  it('converts Romanian cedilla letters to comma-below letters', () => {
    expect(LANGUAGES.romanian.normalize('şase ţară Şi Ţ')).toBe('șase țară Și Ț');
  });
  it('hides only tone or stress marks, never letters', () => {
    const hide = (id: LanguageId, t: string) => buildUnits(t, 'text', LANGUAGES[id], { ...opts, marks: 'hide' })[0].text;
    expect(hide('yoruba', 'ọ̀rẹ́')).toBe('ọrẹ');
    expect(hide('yoruba', 'Ìṣẹ́gun')).toBe('Iṣẹgun');
    expect(hide('russian', 'молоко́ ещё йогурт')).toBe('молоко ещё йогурт');
    expect(hide('greek', 'προϋπόθεση')).toBe('προϋποθεση');
    expect(hide('tagalog', 'baká Señor')).toBe('baka Señor');
  });
  it('flags imported rows in the wrong script', () => {
    const e = (native: string) => ({ native } as never);
    expect(foreignScriptEntries([e('книга'), e('book')], LANGUAGES.russian)).toHaveLength(1);
    expect(foreignScriptEntries([e('βιβλίο'), e('книга')], LANGUAGES.greek)).toHaveLength(1);
    expect(foreignScriptEntries([e('maison'), e('дом')], LANGUAGES.french)).toHaveLength(1);
  });
});

describe('romanisation', () => {
  it('Russian: learner letter-by-letter scheme', () => {
    expect(romanizeRussian('Щука')).toBe('Shchuka');
    expect(romanizeRussian('молоко́')).toBe('molokó');
    expect(romanizeRussian('подъезд')).toBe('podʺezd');
    expect(romanizeRussian('ёжик')).toBe('yozhik');
    expect(romanizeRussian('СССР')).toBe('SSSR');
    expect(romanizeRussian('Я люблю кофе.')).toBe('Ya lyublyu kofe.');
  });
  it('Greek: ELOT 743', () => {
    expect(romanizeGreek('ευχαριστώ')).toBe('efcharistó');
    expect(romanizeGreek('αύριο')).toBe('ávrio');
    expect(romanizeGreek('Ευρώπη')).toBe('Evrópi');
    expect(romanizeGreek('Αγγλία')).toBe('Anglía');
    expect(romanizeGreek('που')).toBe('pou');
    expect(romanizeGreek('ΑΘΗΝΑ')).toBe('ATHINA');
    expect(romanizeGreek('φίλος')).toBe('fílos');
    expect(romanizeGreek('γκρι')).toBe('gkri');
    expect(romanizeGreek('τι κάνεις;')).toBe('ti káneis;');
  });
  it('prints the romanisation only for Russian and Greek', () => {
    const auto = (id: LanguageId, t: string) => buildUnits(t, 'word', LANGUAGES[id], { ...opts, transliterate: true })[0].auto;
    expect(auto('russian', 'книга')).toBe('kniga');
    expect(auto('greek', 'νερό')).toBe('neró');
    expect(auto('french', 'livre')).toBeUndefined();
    expect(LANGUAGES.french.capabilities.transliteration.supported).toBe(false);
  });
});

describe('audio voices', () => {
  const v = (lang: string, localService = true) => ({ lang, localService, name: lang } as SpeechSynthesisVoice);
  it('prefers a Brazilian voice for Brazilian Portuguese, else any Portuguese', () => {
    expect(pickVoice([v('pt-PT'), v('pt-BR')], 'pt-BR')?.lang).toBe('pt-BR');
    expect(pickVoice([v('pt-PT')], 'pt-BR')?.lang).toBe('pt-PT');
  });
  it('matches Filipino and legacy Indonesian voice tags', () => {
    expect(pickVoice([v('fil-PH')], 'tl')?.lang).toBe('fil-PH');
    expect(pickVoice([v('in-ID')], 'id')?.lang).toBe('in-ID');
    expect(pickVoice([v('sv-SE')], 'da')).toBeNull();
  });
});

describe('worksheets', () => {
  for (const id of NEW) {
    it(`${id}: samples render in every mode and font without warnings`, () => {
      for (const f of LANGUAGES[id].fonts) for (const mode of ['character', 'word', 'text'] as const) {
        const doc = generate(reg, LANGUAGES[id].samples[mode], cfgFor(id, { mode, fontId: f.id }));
        expect(doc.warnings, `${mode} / ${f.file}`).toEqual([]);
        expect(doc.unitCount).toBeGreaterThan(0);
      }
    });
  }
  it('Greek offers no Andika (it has no Greek letters)', () => {
    expect(LANGUAGES.greek.fonts.map((f) => f.file)).not.toContain('Andika-Regular.ttf');
  });
});
