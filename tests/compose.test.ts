import { describe, expect, it, vi } from 'vitest';
import { registry } from './helpers';
import { DEFAULT_CONFIG, type GlyphsPrim, type WorksheetConfig } from '../src/engine/types';
import { ensureFonts, generate } from '../src/engine/generate';
import { buildUnits, parseEntries } from '../src/engine/content';
import { documentToPdf } from '../src/engine/pdf';
import { LANGUAGES, LANGUAGE_ORDER } from '../src/languages';
import { entriesToWorksheetText, textToEntries } from '../src/corpus';
import {
  buildPrompt, ComposeError, composeOffline, composeWithClaude, corpusFromEntries, corpusFromText, describeCorpus,
  findTargets, isQuestion, isSentence, parseClaudeScript, scriptToCollection, scriptToWorksheetText, collectionToLines,
  DEFAULT_COMPOSE, type ComposeOptions,
} from '../src/compose';

const reg = registry();
const ja = LANGUAGES.japanese;
async function gen(text: string, patch: Partial<WorksheetConfig>) {
  const cfg = { ...DEFAULT_CONFIG, ...patch } as WorksheetConfig;
  await ensureFonts(reg, cfg);
  return generate(reg, text, cfg);
}
const allText = (d: Awaited<ReturnType<typeof gen>>) =>
  d.pages.flatMap((p) => p.items).filter((i): i is GlyphsPrim => i.type === 'glyphs' && !!i.text).map((i) => i.text);

const JA_CORPUS = [
  'みず | mizu | water', 'パン | pan | bread', 'えき | eki | station', 'ください | kudasai | please (give me)',
  'こんにちは。 | konnichiwa | Hello.',
  'えきはどこですか。 | eki wa doko desu ka | Where is the station?',
  'えきはあそこです。 | eki wa asoko desu | The station is over there.',
  'みずをください。 | mizu o kudasai | Water, please.',
  'パンはありますか。 | pan wa arimasu ka | Do you have bread?',
  'はい、パンがあります。 | hai, pan ga arimasu | Yes, we have bread.',
  'ありがとうございます。 | arigatō gozaimasu | Thank you.',
].join('\n');

describe('line syntax: speaker and {gaps}', () => {
  it('reads a fourth field as the speaker and braces as recall targets', () => {
    const [u] = parseEntries('{みず}を{ください}。 | mizu o kudasai | Water, please. | Ken');
    expect(u).toMatchObject({ text: 'みずをください。', reading: 'mizu o kudasai', meaning: 'Water, please.', speaker: 'Ken', gaps: ['みず', 'ください'] });
  });
  it('keeps speaker and gaps through buildUnits in text mode', () => {
    const units = buildUnits('{みず}をください。 | | | A', 'text', ja, { marks: 'show', dedupe: true });
    expect(units[0]).toMatchObject({ text: 'みずをください。', speaker: 'A', gaps: ['みず'] });
  });
  it('strips gaps the same way as the text when diacritics are hidden', () => {
    const he = LANGUAGES.hebrew;
    const units = buildUnits('אֲנִי {שׁוֹתֶה} מַיִם', 'text', he, { marks: 'hide', dedupe: true });
    expect(units[0].text).toContain(units[0].gaps![0]);
  });
});

describe('corpus reading', () => {
  it('tells words from sentences across scripts', () => {
    expect(isSentence('みず', ja)).toBe(false);
    expect(isSentence('えきはどこですか。', ja)).toBe(true);
    expect(isSentence('ฉันชอบกินข้าวมาก', LANGUAGES.thai)).toBe(true);
    expect(isSentence('ข้าว', LANGUAGES.thai)).toBe(false);
    expect(isSentence('أين المحطة؟', LANGUAGES.arabic)).toBe(true);
    expect(isSentence('ውሃ', LANGUAGES.amharic)).toBe(false);
    expect(isSentence('मैं पानी पीता हूँ।', LANGUAGES.hindi)).toBe(true);
  });
  it('recognises questions by punctuation, particle or English meaning', () => {
    expect(isQuestion({ text: 'أين المحطة؟' }, LANGUAGES.arabic)).toBe(true);
    expect(isQuestion({ text: 'えきはどこですか。' }, ja)).toBe(true);
    expect(isQuestion({ text: 'คุณชื่ออะไรครับ' }, LANGUAGES.thai)).toBe(true);
    expect(isQuestion({ text: 'X', meaning: 'Where is it?' }, ja)).toBe(true);
    expect(isQuestion({ text: 'えきはあそこです。' }, ja)).toBe(false);
  });
  it('splits a comma list into words and counts the corpus', () => {
    const items = corpusFromText('みず、パン、えき\nえきはどこですか。', ja);
    expect(items.map((i) => i.text)).toEqual(['みず', 'パン', 'えき', 'えきはどこですか。']);
    expect(describeCorpus(items)).toEqual({ sentences: 1, words: 3 });
  });
  it('finds the longest corpus words in a line', () => {
    expect(findTargets('good morning, good friend', ['good', 'good morning', 'friend'])).toEqual(['good morning', 'good', 'friend']);
  });
});

describe('offline composer', () => {
  const items = corpusFromText(JA_CORPUS, ja);
  it('builds a dialogue from the learner\'s sentences that covers their words', () => {
    const s = composeOffline(items, { ...DEFAULT_COMPOSE, length: 5, speakers: ['Ken', 'Yui'] }, ja);
    expect(s.engine).toBe('offline');
    expect(s.lines.length).toBeGreaterThanOrEqual(4);
    expect(s.lines.map((l) => l.speaker).slice(0, 4)).toEqual(['Ken', 'Yui', 'Ken', 'Yui']);
    expect(s.used.sort()).toEqual(['えき', 'ください', 'パン', 'みず'].sort());
    expect(isQuestion(s.lines[s.lines.length - 1], ja)).toBe(false);
    // Keeps the corpus order.
    const order = s.lines.map((l) => items.find((i) => i.text === l.text)!.index);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const l of s.lines) for (const t of l.targets) expect(l.text).toContain(t);
  });
  it('builds a story without speakers, and different seeds can pick differently but stay valid', () => {
    const a = composeOffline(items, { ...DEFAULT_COMPOSE, kind: 'story', length: 3, seed: 2 }, ja);
    expect(a.lines.every((l) => !l.speaker)).toBe(true);
    expect(a.lines).toHaveLength(3);
  });
  it('explains when there are no sentences to arrange', () => {
    expect(() => composeOffline(corpusFromText('みず\nパン', ja), DEFAULT_COMPOSE, ja)).toThrow(ComposeError);
  });
});

describe('scripts as worksheets and collections', () => {
  const items = corpusFromText(JA_CORPUS, ja);
  const script = composeOffline(items, { ...DEFAULT_COMPOSE, length: 6 }, ja);
  it('writes editor lines with {targets} and the speaker field', () => {
    const t = scriptToWorksheetText(script.lines);
    const parsed = parseEntries(t);
    expect(parsed.map((p) => p.text)).toEqual(script.lines.map((l) => l.text));
    expect(parsed.map((p) => p.speaker)).toEqual(script.lines.map((l) => l.speaker));
    expect(parsed.map((p) => p.gaps ?? [])).toEqual(script.lines.map((l) => l.targets));
  });
  it('saves as a collection and comes back as the same worksheet text', () => {
    const c = scriptToCollection(script, 'At the station');
    expect(c.entries[0].tags).toContain('dialogue');
    expect(c.entries[0].native).not.toMatch(/[{}]/);
    expect(entriesToWorksheetText(c.entries)).toBe(scriptToWorksheetText(script.lines));
    expect(collectionToLines(c.entries).map((l) => l.speaker)).toEqual(script.lines.map((l) => l.speaker));
    // A saved script can also be the corpus for the next one.
    expect(corpusFromEntries(c.entries, ja).length).toBe(script.lines.length);
  });
  it('keeps speakers and targets when the editor text is saved as a set', () => {
    const entries = textToEntries(scriptToWorksheetText(script.lines), 'lines', ja);
    expect(entriesToWorksheetText(entries)).toBe(scriptToWorksheetText(script.lines));
  });
});

describe('Claude composer', () => {
  const items = corpusFromText(JA_CORPUS, ja);
  const opts: ComposeOptions = { ...DEFAULT_COMPOSE, length: 4, speakers: ['Ken', 'Yui'], topic: 'At the station' };
  const reply = {
    title: 'At the station',
    lines: [
      { speaker: 'Ken', text: 'すみません、えきはどこですか。', reading: 'sumimasen, eki wa doko desu ka', meaning: 'Excuse me, where is the station?', targets: ['えき', 'ちかてつ'] },
      { speaker: 'Yui', text: 'えきはあそこです。', reading: 'eki wa asoko desu', meaning: 'The station is over there.', targets: ['えき'] },
      { speaker: 'Ken', text: '{ありがとう}。', reading: 'arigatō', meaning: 'Thanks.', targets: [] },
      { speaker: 'Yui', text: '', reading: '', meaning: '', targets: [] },
    ],
  };
  it('asks for the language, length, speakers, topic and the corpus', () => {
    const { system, user } = buildPrompt(items, opts, ja);
    expect(system).toContain('Japanese');
    expect(system).toContain('Hepburn');
    expect(user).toContain('Ken and Yui');
    expect(user).toContain('4 lines');
    expect(user).toContain('At the station');
    expect(user).toContain('- みず (water)');
  });
  it('keeps only targets that really occur and drops empty lines and braces', () => {
    const s = parseClaudeScript(reply, items, opts, ja, 'claude-opus-5-5');
    expect(s.lines).toHaveLength(3);
    expect(s.lines[0].targets).toEqual(['えき']);
    expect(s.lines[2].text).toBe('ありがとう。');
    expect(s.used).toContain('えき');
    expect(s.unused).toContain('パン');
  });
  const fakeClient = (res: object) => {
    const create = vi.fn().mockResolvedValue(res);
    return { client: { beta: { messages: { create } } } as never, create };
  };
  const ok = { model: 'claude-opus-5-5', stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(reply) }] };
  it('sends a structured-output request with fallbacks on Opus', async () => {
    const { client, create } = fakeClient(ok);
    const s = await composeWithClaude(items, opts, ja, { apiKey: 'test', model: 'claude-opus-5-5' }, client);
    expect(s.engine).toBe('claude');
    const body = create.mock.calls[0][0];
    expect(body.model).toBe('claude-opus-5-5');
    expect(body.output_config.format.type).toBe('json_schema');
    expect(body.fallbacks).toBe('default');
    expect(body.betas).toContain('server-side-fallback-2026-07-01');
  });
  it('does not ask for fallbacks on Haiku', async () => {
    const { client, create } = fakeClient(ok);
    await composeWithClaude(items, opts, ja, { apiKey: 'test', model: 'claude-haiku-5-5' }, client);
    expect(create.mock.calls[0][0].fallbacks).toBeUndefined();
  });
  it('reports refusals, cut-offs and a missing key plainly', async () => {
    await expect(composeWithClaude(items, opts, ja, { apiKey: 'k', model: 'claude-opus-5-5' }, fakeClient({ ...ok, stop_reason: 'refusal', content: [] }).client)).rejects.toThrow(/declined/);
    await expect(composeWithClaude(items, opts, ja, { apiKey: 'k', model: 'claude-opus-5-5' }, fakeClient({ ...ok, stop_reason: 'max_tokens' }).client)).rejects.toThrow(/fewer lines/);
    await expect(composeWithClaude(items, opts, ja, { apiKey: ' ', model: 'claude-opus-5-5' })).rejects.toThrow(/API key/);
  });
});

describe('fill-the-gaps worksheet', () => {
  it('blanks the marked words, lists them in a word bank and keys the full lines', async () => {
    const d = await gen('{みず}をください。 | mizu o kudasai | Water, please. | Ken\nえきは{あそこ}です。 | | The station is over there. | Yui', { language: 'japanese', mode: 'text', activity: 'cloze' });
    const t = allText(d);
    // Japanese uses genkō cells: the gap is two empty cells, then the rest of the line.
    const row = t.slice(t.indexOf('1.  Ken:  Water, please.') + 1, t.indexOf('1.  Ken:  Water, please.') + 6);
    expect(row).toEqual(['を', 'く', 'だ', 'さ', 'い']);
    const lined = allText(await gen('{みず}をください。', { language: 'japanese', mode: 'text', activity: 'cloze', guide: 'ruled' }));
    expect(lined.some((x) => /^_{4,}をください。$/.test(x))).toBe(true);
    expect(t).toContain('Word bank');
    expect(t).toContain('みず');
    expect(t).toContain('あそこ');
    expect(t.some((x) => x.includes('Ken:'))).toBe(true);
    expect(t).toContain('Answer key');
    expect(t).toContain('みずをください。');
    expect(d.warnings).toEqual([]);
  });
  it('picks the longest word when a line has no marks', async () => {
    const d = await gen('I drink cold water today', { language: 'vietnamese', mode: 'text', activity: 'cloze' });
    expect(allText(d).some((x) => x.startsWith('I drink cold water _') || x.includes('_'))).toBe(true);
  });
  it('shows the speaker above each dialogue line when tracing', async () => {
    const d = await gen('みずをください。 | | | Ken', { language: 'japanese', mode: 'text', activity: 'trace', annotation: 'none' });
    expect(allText(d)).toContain('Ken:');
  });

  // Every language: compose from its own library sentences (or text sample), then print a cloze test and a PDF.
  for (const id of LANGUAGE_ORDER) {
    it(`works end to end for ${LANGUAGES[id].name}`, async () => {
      const a = LANGUAGES[id];
      const lib = a.library.filter((s) => ['Beginner vocabulary', 'Everyday expressions', 'Beginner sentences'].includes(s.category)).map((s) => s.lines).join('\n');
      const items = corpusFromText(`${lib}\n${a.samples.text}`, a);
      let text: string;
      try {
        text = scriptToWorksheetText(composeOffline(items, { ...DEFAULT_COMPOSE, kind: 'story', length: 6 }, a).lines);
      } catch (e) {
        expect(e).toBeInstanceOf(ComposeError);
        text = a.samples.text;
      }
      const d = await gen(text, { language: id, mode: 'text', activity: 'cloze', guide: 'auto', fontId: a.fonts[0].id });
      expect(d.pages.length).toBeGreaterThan(1);
      expect(allText(d)).toContain('Answer key');
      expect(d.warnings.filter((w) => w.includes('no glyph'))).toEqual([]);
      const pdf = await documentToPdf(d, reg);
      expect(pdf.byteLength).toBeGreaterThan(1000);
    });
  }
});
