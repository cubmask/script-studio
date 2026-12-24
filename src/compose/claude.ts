// Claude composer: writes a new dialogue or story that reuses the learner's corpus words.
// Runs only when the learner turns it on and gives their own Anthropic API key; the request goes
// straight from the browser to api.anthropic.com.
import type Anthropic from '@anthropic-ai/sdk';
import type { LanguageAdapter } from '../languages/types';
import type { LanguageId } from '../engine/types';
import { findTargets } from './corpus';
import { ComposeError } from './offline';
import type { ComposeOptions, CorpusItem, GeneratedScript, ScriptLine } from './types';

export const CLAUDE_MODELS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 (best quality)' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 (faster)' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (fastest, cheapest)' },
] as const;
export type ClaudeModel = (typeof CLAUDE_MODELS)[number]['id'];
export const DEFAULT_MODEL: ClaudeModel = 'claude-opus-5-5';

const LATIN = 'leave empty (the script is already Latin)';
/** The romanisation each language's readings should use, matching what the app prints elsewhere. */
const READING_SCHEME: Record<LanguageId, string> = {
  japanese: 'Hepburn romaji', mandarin: 'Hanyu Pinyin with tone marks, written word by word, in Simplified characters unless the corpus is Traditional', korean: 'Revised Romanization of Korean', thai: 'Royal Thai General System (RTGS) with tone left unmarked',
  vietnamese: LATIN, arabic: 'simple learner transliteration (ā ī ū for long vowels)',
  persian: 'simple learner transliteration', urdu: 'simple learner transliteration', shahmukhi: 'simple learner transliteration',
  hebrew: 'simple learner transliteration', amharic: 'simple learner transliteration', hindi: 'IAST', punjabi: 'IAST',
  russian: 'simple learner romanisation (zh, kh, ts, ch, sh, shch, ya, yu, yo)', greek: 'ELOT 743 romanisation',
  french: LATIN, italian: LATIN, german: LATIN, spanish: LATIN, portuguese: LATIN, swedish: LATIN, danish: LATIN, hungarian: LATIN,
  romanian: LATIN, polish: LATIN, turkish: LATIN, indonesian: LATIN, tagalog: LATIN, swahili: LATIN, somali: LATIN, yoruba: LATIN,
  twi: LATIN, xhosa: LATIN, zulu: LATIN,
};

/** Caps what is sent so a huge collection doesn't make a huge request. */
const MAX_ITEMS = 400;

export const SCRIPT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['title', 'lines'],
  properties: {
    title: { type: 'string', description: 'Short title in English' },
    lines: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['speaker', 'text', 'reading', 'meaning', 'targets'],
        properties: {
          speaker: { type: 'string', description: 'Speaker name for dialogues; empty string for stories' },
          text: { type: 'string', description: 'One sentence in the target language and native script' },
          reading: { type: 'string', description: 'Romanisation of the sentence' },
          meaning: { type: 'string', description: 'Natural English translation' },
          targets: { type: 'array', items: { type: 'string' }, description: 'Corpus words used in this line, copied exactly as they appear in text' },
        },
      },
    },
  },
} as const;

export function buildPrompt(items: CorpusItem[], opts: ComposeOptions, adapter: LanguageAdapter): { system: string; user: string } {
  const list = items.slice(0, MAX_ITEMS).map((i) => `- ${i.text}${i.meaning ? ` (${i.meaning})` : ''}`).join('\n');
  const speakers = opts.speakers.filter(Boolean).length ? opts.speakers.filter(Boolean) : ['A', 'B'];
  const shape = opts.kind === 'dialogue'
    ? `a complete dialogue between ${speakers.join(' and ')}, with an opening, a clear exchange where each line answers or follows from the one before, and a natural closing. Put the speaker's name in "speaker" exactly as given.`
    : 'a complete short story with a beginning, a middle and an ending, told one sentence per line. Leave "speaker" empty.';
  const system = [
    `You write graded reading material for people learning ${adapter.name}. The learner will later be tested on recalling it, so every sentence must be correct, natural ${adapter.name} as a native speaker would write it, in the standard native script (locale ${adapter.locale}).`,
    'Build the text around the learner\'s corpus: use as many corpus words and phrases as fit naturally, in their exact written form where grammar allows, and reuse corpus sentences or close variants where they help. Add only common grammar words and very frequent vocabulary beyond the corpus.',
    `For "reading" use ${READING_SCHEME[adapter.id]}. For "meaning" give a natural English translation of the line.`,
    'In "targets" list the corpus words or phrases that appear in that line, copied character for character from the line text. Never put braces, brackets or notes inside "text".',
  ].join('\n\n');
  const user = [
    `Write ${shape}`,
    `Length: ${opts.length} lines. Level: ${opts.level ?? 'beginner'}.${opts.topic?.trim() ? ` Topic: ${opts.topic.trim()}.` : ''}`,
    `Learner's corpus (${Math.min(items.length, MAX_ITEMS)} items${items.length > MAX_ITEMS ? ` of ${items.length}` : ''}):`,
    list,
  ].join('\n\n');
  return { system, user };
}

interface RawScript { title?: unknown; lines?: unknown }

/** Turns Claude's JSON into a script, keeping only targets that really occur in each line. */
export function parseClaudeScript(raw: RawScript, items: CorpusItem[], opts: ComposeOptions, adapter: LanguageAdapter, model?: string): GeneratedScript {
  if (!Array.isArray(raw.lines) || !raw.lines.length) throw new ComposeError('Claude returned no lines. Try again, or shorten the corpus.');
  const corpusWords = items.filter((i) => !i.sentence).map((i) => i.text);
  const lines: ScriptLine[] = [];
  for (const l of raw.lines as Record<string, unknown>[]) {
    const text = typeof l.text === 'string' ? adapter.normalize(l.text).replace(/[{}]/g, '').trim() : '';
    if (!text) continue;
    const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
    const claimed = Array.isArray(l.targets) ? l.targets.filter((t): t is string => typeof t === 'string').map((t) => adapter.normalize(t).trim()) : [];
    const targets = [...new Set([...claimed.filter((t) => t && text.includes(t)), ...findTargets(text, corpusWords)])]
      .sort((a, b) => text.indexOf(a) - text.indexOf(b));
    lines.push({
      text, reading: str(l.reading), meaning: str(l.meaning), targets,
      ...(opts.kind === 'dialogue' && str(l.speaker) ? { speaker: str(l.speaker) } : {}),
    });
  }
  if (!lines.length) throw new ComposeError('Claude returned no usable lines. Try again.');
  const all = new Set(lines.flatMap((l) => l.targets));
  const used = corpusWords.filter((w) => all.has(w) || lines.some((l) => l.text.includes(w)));
  return {
    kind: opts.kind, language: adapter.id, engine: 'claude', model, lines,
    title: (typeof raw.title === 'string' && raw.title.trim()) || opts.topic?.trim() || (opts.kind === 'dialogue' ? 'Dialogue' : 'Story'),
    used, unused: corpusWords.filter((w) => !used.includes(w)),
    warnings: ['Written by Claude. Have a teacher or native speaker check it before you rely on it for testing.'],
  };
}

export interface ClaudeRequest { apiKey: string; model: ClaudeModel; signal?: AbortSignal }

/** Calls the Messages API from the browser with the learner's own key and returns the parsed script. */
export async function composeWithClaude(items: CorpusItem[], opts: ComposeOptions, adapter: LanguageAdapter, req: ClaudeRequest, client?: Anthropic): Promise<GeneratedScript> {
  if (!items.length) throw new ComposeError('Your corpus is empty. Add words or sentences first.');
  if (!client && !req.apiKey.trim()) throw new ComposeError('Enter your Anthropic API key to use Claude.');
  // The SDK is loaded only when Claude is used, so the worksheet app stays small and fully offline otherwise.
  const { default: SDK } = await import('@anthropic-ai/sdk');
  const api = client ?? new SDK({ apiKey: req.apiKey.trim(), dangerouslyAllowBrowser: true });
  const { system, user } = buildPrompt(items, opts, adapter);
  // Opus and Sonnet can hand a declined request to another model server-side; Haiku has no fallback.
  const fallback = req.model === 'claude-haiku-5-5' ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const };
  let res;
  try {
    res = await api.beta.messages.create({
      model: req.model,
      max_tokens: 16000,
      system,
      messages: [{ role: 'user', content: user }],
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCRIPT_SCHEMA as unknown as Record<string, unknown> } },
      ...fallback,
    }, { signal: req.signal });
  } catch (e) {
    if (e instanceof SDK.AuthenticationError) throw new ComposeError('Anthropic did not accept the API key. Check it and try again.');
    if (e instanceof SDK.PermissionDeniedError) throw new ComposeError('This API key is not allowed to use that model. Pick another model or check your Anthropic account.');
    if (e instanceof SDK.RateLimitError) throw new ComposeError('Anthropic is rate-limiting this key. Wait a minute and try again.');
    if (e instanceof SDK.APIConnectionError) throw new ComposeError('Could not reach api.anthropic.com. Check your connection.');
    if (e instanceof SDK.APIError) throw new ComposeError(`Anthropic returned an error (${e.status ?? 'unknown'}): ${e.message}`);
    throw e;
  }
  if (res.stop_reason === 'refusal') throw new ComposeError('Claude declined to write this. Try a different topic.');
  if (res.stop_reason === 'max_tokens') throw new ComposeError('The script was too long and got cut off. Ask for fewer lines.');
  const text = res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
  let raw: RawScript;
  try { raw = JSON.parse(text) as RawScript; } catch { throw new ComposeError('Claude\'s answer was not in the expected format. Try again.'); }
  return parseClaudeScript(raw, items, opts, adapter, res.model);
}
