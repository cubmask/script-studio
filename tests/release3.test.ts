import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from '../src/languages';
import type { LanguageId } from '../src/engine/types';
import {
  autoMap, buildAnkiCsv, CARD_TYPES, collectionToCsv, detectDelimiter, entriesToWorksheetText, entryKind, facets, filterEntries,
  findDuplicates, foreignScriptEntries, looksLikeHeader, memoryStore, mergeEntries, newCollection, parseDelimited, positionalMapping,
  presetsFromJson, presetsToJson, rowsToEntries, splitTags, textToEntries, toDelimited, type CorpusEntry,
} from '../src/corpus';
import { buildUnits } from '../src/engine/content';
import { DEFAULT_CONFIG } from '../src/engine/types';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const read = (f: string) => fs.readFileSync(path.join(dir, f), 'utf8');
const importFile = (f: string) => {
  const rows = parseDelimited(read(f));
  const header = looksLikeHeader(rows[0]);
  return rowsToEntries(rows, header ? autoMap(rows[0]) : positionalMapping(rows[0].length), header);
};
const FIXTURES: [LanguageId, string, number][] = [
  ['arabic', 'arabic.csv', 4], ['hebrew', 'hebrew.csv', 4], ['persian', 'persian.csv', 3], ['thai', 'thai.tsv', 5],
  ['vietnamese', 'vietnamese.csv', 9], ['amharic', 'amharic.csv', 6], ['korean', 'korean.csv', 4], ['japanese', 'japanese.csv', 4],
];

describe('CSV parsing', () => {
  it('detects comma, semicolon and tab', () => {
    expect(detectDelimiter(read('arabic.csv'))).toBe(';');
    expect(detectDelimiter(read('thai.tsv'))).toBe('\t');
    expect(detectDelimiter(read('japanese.csv'))).toBe(',');
  });
  it('handles BOM, CRLF, quoted commas, doubled quotes and embedded newlines', () => {
    const k = parseDelimited(read('korean.csv'));
    expect(k[0][0]).toBe('Word');
    expect(k[1]).toEqual(['학교', 'hakgyo', 'school', '1', 'noun, school']);
    const h = parseDelimited(read('hebrew.csv'));
    expect(h[1][2]).toBe('hello, peace');
    expect(h[4][0]).toBe('בַּיִת');
    expect(h[4][2]).toBe('house\n(home)');
    expect(parseDelimited('a,"say ""hi""",c\n')).toEqual([['a', 'say "hi"', 'c']]);
  });
  it('round-trips through toDelimited', () => {
    const rows = [['שָׁלוֹם', 'a,b', 'q"uote', 'line\nbreak', ' pad ']];
    expect(parseDelimited(toDelimited(rows), ',')).toEqual(rows);
  });
});

describe('column mapping', () => {
  it('maps the brief\'s headers and common alternatives', () => {
    expect(autoMap(['Native_Text', 'Transliteration', 'Pronunciation', 'English', 'Character_Family', 'Topic', 'Level', 'Source', 'Tags']))
      .toEqual({ native: 0, transliteration: 1, pronunciation: 2, english: 3, family: 4, topic: 5, level: 6, source: 7, tags: 8 });
    const j = autoMap(['Kanji', 'Kana', 'Romaji', 'Meaning', 'Tags']);
    expect([j.native, j.pronunciation, j.transliteration, j.english, j.tags]).toEqual([0, 1, 2, 3, 4]);
    const k = autoMap(['Word', 'Reading', 'Meaning']);
    expect([k.native, k.pronunciation, k.english]).toEqual([0, 1, 2]);
  });
  it('uses native | reading | meaning order for files without a header', () => {
    const rows = parseDelimited('كِتَاب,kitāb,book\n');
    expect(looksLikeHeader(rows[0])).toBe(false);
    const { entries } = rowsToEntries(rows, positionalMapping(3), false);
    expect(entries[0]).toMatchObject({ native: 'كِتَاب', pronunciation: 'kitāb', english: 'book' });
  });
});

describe('importing native-script CSV files in all eight languages', () => {
  for (const [lang, file, n] of FIXTURES) {
    it(`${lang}: every row imported verbatim, all in the right script`, () => {
      const { entries, skippedEmpty } = importFile(file);
      expect(entries).toHaveLength(n);
      expect(skippedEmpty).toBe(0);
      expect(foreignScriptEntries(entries, LANGUAGES[lang])).toEqual([]);
      for (const e of entries) expect(e.native).toBe(e.native.normalize('NFC'));
      // Data survives the worksheet path: readings and meanings print exactly as imported.
      const units = buildUnits(entriesToWorksheetText(entries), 'word', LANGUAGES[lang], { ...DEFAULT_CONFIG, dedupe: false });
      expect(units.map((u) => u.text)).toEqual(entries.map((e) => e.native));
      entries.forEach((e, i) => { if (e.english) expect(units[i].meaning).toBe(e.english.replace(/\s*\n\s*/g, ' ')); });
    });
  }
  it('keeps the exact field values', () => {
    const j = importFile('japanese.csv').entries;
    expect(j[1]).toMatchObject({ native: '学校', pronunciation: 'がっこう', transliteration: 'gakkō', english: 'school', tags: ['noun'] });
    const k = importFile('korean.csv').entries;
    expect(k[0]).toMatchObject({ native: '학교', level: '1', tags: ['noun', 'school'] });
    const a = importFile('arabic.csv').entries;
    expect(a[0]).toMatchObject({ native: 'كِتَاب', transliteration: 'kitāb', topic: 'school', tags: ['noun', 'beginner'] });
    const p = importFile('persian.csv').entries;
    expect(p[2].native).toBe('می‌خواهم'); // ZWNJ kept
    const v = importFile('vietnamese.csv').entries;
    expect(v.slice(3).map((e) => e.native)).toEqual(['ma', 'má', 'mà', 'mả', 'mã', 'mạ']);
  });
  it('flags rows that are not in the selected script', () => {
    const ko = importFile('korean.csv').entries;
    expect(foreignScriptEntries(ko, LANGUAGES.japanese)).toHaveLength(4);
    expect(foreignScriptEntries(ko, LANGUAGES.korean)).toHaveLength(0);
  });
  it('skips rows with an empty native column and counts them', () => {
    const r = rowsToEntries([['Native_Text', 'English'], ['', 'nothing'], ['ก', 'chicken']], autoMap(['Native_Text', 'English']), true);
    expect(r.entries).toHaveLength(1);
    expect(r.skippedEmpty).toBe(1);
  });
});

describe('TXT import', () => {
  it('reads bar-syntax lines', () => {
    const e = textToEntries(read('amharic.txt'), 'lines', LANGUAGES.amharic, ['lesson1']);
    expect(e.map((x) => [x.native, x.pronunciation, x.english, x.tags])).toEqual([
      ['ሰላም', 'sälam', 'hello', ['lesson1']], ['አመሰግናለሁ', 'amäsäggənallähu', 'thank you', ['lesson1']],
    ]);
  });
  it('extracts unique words and characters', () => {
    expect(textToEntries('สวัสดีครับ สวัสดีค่ะ', 'words', LANGUAGES.thai).map((e) => e.native)).toContain('สวัสดี');
    expect(textToEntries('학교 학생', 'characters', LANGUAGES.korean).map((e) => e.native)).toEqual(['학', '교', '생']);
    expect(textToEntries('שָׁלוֹם', 'characters', LANGUAGES.hebrew).map((e) => e.native)).toEqual(['שָׁ', 'ל', 'וֹ', 'ם']) // holam male is its own letter;
  });
});

describe('collections', () => {
  const base: CorpusEntry[] = [{ id: '1', native: '水', pronunciation: 'みず', tags: ['noun'] }];
  it('never overwrites existing readings or meanings on re-import', () => {
    const r = mergeEntries(base, [{ id: '2', native: '水', pronunciation: 'すい', english: 'water', tags: ['n5'] }]);
    expect(r.entries).toHaveLength(1);
    expect(r.entries[0]).toMatchObject({ pronunciation: 'みず', english: 'water', tags: ['noun', 'n5'] });
    expect(r.duplicates).toBe(1);
    expect(r.filled).toBe(1);
    expect(r.conflicts).toEqual([{ native: '水', field: 'pronunciation', kept: 'みず', incoming: 'すい' }]);
    expect(base[0].english).toBeUndefined(); // input not mutated
  });
  it('treats NFC and NFD spellings as the same entry, and can keep both on request', () => {
    const nfd = 'mạ'.normalize('NFD');
    expect(mergeEntries([{ id: 'a', native: 'mạ', tags: [] }], [{ id: 'b', native: nfd, tags: [] }]).added).toBe(0);
    expect(mergeEntries(base, [{ id: '3', native: '水', tags: [] }], 'keep-both').entries).toHaveLength(2);
  });
  it('finds duplicates within a file', () => {
    const r = mergeEntries([], [{ id: 'a', native: 'ก', tags: [] }, { id: 'b', native: 'ก', tags: [] }]);
    expect([r.added, r.duplicates]).toEqual([1, 1]);
    expect(findDuplicates([{ id: 'a', native: 'ก', tags: [] }, { id: 'b', native: 'ก', tags: [] }]).get('ก')).toBe(2);
  });
  it('filters by text, tag, topic, level and family, and lists facets', () => {
    const e = importFile('arabic.csv').entries;
    expect(filterEntries(e, { tag: 'phrase' }).map((x) => x.native)).toEqual(['شُكْرًا']);
    expect(filterEntries(e, { topic: 'school', query: 'pen' })).toHaveLength(1);
    expect(facets(e).topics).toEqual(['expressions', 'school']);
    const am = importFile('amharic.csv').entries;
    expect(filterEntries(am, { family: 'ለ' }).map((x) => x.native)).toEqual(['ለ', 'ሉ']);
  });
  it('exports CSV with the brief\'s headers that re-imports to the same data', () => {
    const e = importFile('hebrew.csv').entries;
    const csv = collectionToCsv(e);
    expect(csv.split('\r\n')[0]).toBe('Native_Text,Transliteration,Pronunciation,English,Character_Family,Topic,Level,Source,Tags');
    const rows = parseDelimited(csv);
    const again = rowsToEntries(rows, autoMap(rows[0]), true).entries;
    expect(again.map(({ id, ...x }) => x)).toEqual(e.map(({ id, ...x }) => x));
  });
  it('writes worksheet text that keeps both reading forms', () => {
    expect(entriesToWorksheetText(importFile('japanese.csv').entries.slice(0, 1))).toBe('水 | みず | water |  | mizu');
    expect(entriesToWorksheetText([{ id: 'x', native: 'ก', tags: [] }])).toBe('ก');
    expect(entriesToWorksheetText([{ id: 'x', native: 'ก', english: 'chicken', tags: [] }])).toBe('ก |  | chicken');
  });
  it('stores and lists collections', async () => {
    const s = memoryStore();
    const c = newCollection('thai', 'Lesson 1', importFile('thai.tsv').entries);
    await s.put(c);
    const [back] = await s.list();
    expect(back.entries).toHaveLength(5);
    back.entries.pop();
    expect((await s.list())[0].entries).toHaveLength(5); // stored copy is independent
    await s.remove(c.id);
    expect(await s.list()).toEqual([]);
  });
  it('splits tags the way users type them', () => {
    expect(splitTags('noun, food; n5')).toEqual(['noun', 'food', 'n5']);
    expect(splitTags('noun food')).toEqual(['noun', 'food']);
    expect(splitTags('')).toEqual([]);
  });
});

describe('Anki export', () => {
  const all = CARD_TYPES.map((t) => t.id);
  it('classifies characters, words and sentences', () => {
    expect(entryKind('ก', LANGUAGES.thai)).toBe('character');
    expect(entryKind('שָׁ', LANGUAGES.hebrew)).toBe('character');
    expect(entryKind('学校', LANGUAGES.japanese)).toBe('word');
    expect(entryKind('cảm ơn', LANGUAGES.vietnamese)).toBe('word');
    expect(entryKind('저는 학생입니다.', LANGUAGES.korean)).toBe('sentence');
    expect(entryKind('わたしは がくせいです。', LANGUAGES.japanese)).toBe('sentence');
  });
  it('writes the brief\'s columns with Anki file headers', () => {
    const r = buildAnkiCsv(importFile('japanese.csv').entries, LANGUAGES.japanese, { types: all, ankiHeaders: true, deck: 'Japanese::Script Studio' });
    const lines = r.csv.split('\r\n');
    expect(lines.slice(0, 5)).toEqual([
      '#separator:Comma', '#html:false',
      '#columns:Card_ID,Language,Script,Exercise_Type,Front,Back,Native_Text,Pronunciation,Transliteration,English,Character_Family,Difficulty,Tags',
      '#tags column:13', '#deck:Japanese::Script Studio',
    ]);
    const rows = parseDelimited(lines.slice(5).join('\n'), ',');
    expect(rows).toHaveLength(r.cards);
    expect(rows.every((x) => x.length === 13)).toBe(true);
    const wm = rows.find((x) => x[3] === 'Word → Meaning' && x[6] === '学校')!;
    expect(wm.slice(1, 6)).toEqual(['Japanese', 'Jpan', 'Word → Meaning', '学校', 'school · がっこう · gakkō']);
    expect(wm[12]).toBe('noun script-studio japanese word-meaning');
    expect(rows.find((x) => x[3] === 'Character → Sound' && x[6] === '水')![5]).toBe('みず · mizu · water');
  });
  it('gives stable, unique card ids', () => {
    const e = importFile('korean.csv').entries;
    const a = buildAnkiCsv(e, LANGUAGES.korean, { types: all, ankiHeaders: false });
    const b = buildAnkiCsv(e.map((x) => ({ ...x, id: 'other' })), LANGUAGES.korean, { types: all, ankiHeaders: false });
    expect(a.csv).toBe(b.csv);
    const ids = parseDelimited(a.csv).slice(1).map((r) => r[0]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(parseDelimited(a.csv)[0][0]).toBe('Card_ID'); // plain CSV has a header row
  });
  it('skips cards that lack the data they need, and says how many', () => {
    const r = buildAnkiCsv(importFile('amharic.csv').entries, LANGUAGES.amharic, { types: all, ankiHeaders: true });
    expect(r.perType['char-meaning']).toEqual({ made: 0, skipped: 4 });
    expect(r.perType['char-sound'].made).toBe(4);
    expect(r.perType['confusion'].made).toBe(4);
    expect(r.perType['word-meaning'].made).toBe(2);
    const conf = parseDelimited(r.csv.split('\r\n').slice(4).join('\n'), ',').filter((x) => x[3] === 'Confusion pairs');
    expect(conf[0][4]).toMatch(/^Which is “hä”\?  (ሀ   ሁ|ሁ   ሀ)$/);
    expect(conf[0][5]).toBe('ሀ');
  });
  it('builds tone-contrast cards from Vietnamese minimal pairs', () => {
    const r = buildAnkiCsv(importFile('vietnamese.csv').entries, LANGUAGES.vietnamese, { types: ['word-meaning'], ankiHeaders: false });
    expect(r.perType['word-meaning'].made).toBe(9);
    const fronts = parseDelimited(r.csv).slice(1).map((x) => x[4]);
    expect(fronts.slice(3)).toEqual(['ma', 'má', 'mà', 'mả', 'mã', 'mạ']);
  });
});

describe('preset files', () => {
  it('round-trips and drops unknown or mistyped keys', () => {
    const p = { Mine: { ...DEFAULT_CONFIG, language: 'thai' as const, rowsPerUnit: 3 } };
    expect(presetsFromJson(presetsToJson(p))).toEqual(p);
    const evil = JSON.stringify({ kind: 'script-studio-presets', version: 1, presets: { X: { language: 'korean', rowsPerUnit: '9', hack: 1 }, Y: { language: 'klingon' } } });
    const got = presetsFromJson(evil);
    expect(Object.keys(got)).toEqual(['X']);
    expect(got.X.rowsPerUnit).toBe(DEFAULT_CONFIG.rowsPerUnit);
    expect('hack' in got.X).toBe(false);
  });
  it('rejects other files with a readable message', () => {
    expect(() => presetsFromJson('nope')).toThrow(/not valid JSON/);
    expect(() => presetsFromJson('{"a":1}')).toThrow(/not a Script Studio presets file/);
  });
});
