import { useEffect, useMemo, useRef, useState } from 'react';
import type { LanguageAdapter } from '../languages';
import type { Activity } from '../engine/types';
import {
  CLAUDE_MODELS, ComposeError, composeOffline, composeWithClaude, corpusFromEntries, corpusFromText, DEFAULT_COMPOSE, DEFAULT_MODEL,
  describeCorpus, scriptToCollection, scriptToPlainText, scriptToWorksheetText,
  type ClaudeModel, type ComposeEngine, type ComposeLevel, type ComposeOptions, type GeneratedScript, type ScriptKind,
} from '../compose';
import type { CorpusApi } from './corpusState';
import { Modal } from './Modal';
import { Segmented, Stepper, Toggle } from './controls';
import { downloadText, loadJSON, saveJSON } from './service';
import { fileNameFrom } from './fileName';

interface Props {
  adapter: LanguageAdapter; corpus: CorpusApi; text: string; fontFamily: string;
  onClose: () => void;
  /** Puts the script into the editor as text-mode lines and switches to the chosen recall activity. */
  onUse: (worksheetText: string, title: string, activity: Activity) => void;
}

const KEY_STORE = 'ss.claudeKey';
const PREFS = 'ss.compose';
interface Prefs { opts: ComposeOptions; engine: ComposeEngine; model: ClaudeModel; remember: boolean }

const USE_AS: { activity: Activity; label: string; hint: string }[] = [
  { activity: 'cloze', label: 'Fill the gaps', hint: 'Corpus words blanked, with a word bank' },
  { activity: 'recall', label: 'Write from memory', hint: 'English prompt, write the whole line' },
  { activity: 'dictation', label: 'Dictation', hint: 'Listen and write each line' },
  { activity: 'trace', label: 'Read and trace', hint: 'Study the script first' },
];

export function ComposeDialog({ adapter, corpus, text, fontFamily, onClose, onUse }: Props) {
  const mine = corpus.collections.filter((c) => c.language === adapter.id);
  const [source, setSource] = useState('editor');
  const [prefs, setPrefs] = useState<Prefs>(() => loadJSON(PREFS, { opts: DEFAULT_COMPOSE, engine: 'offline', model: DEFAULT_MODEL, remember: false }));
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(KEY_STORE) ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [script, setScript] = useState<GeneratedScript | null>(null);
  const [saved, setSaved] = useState('');
  const seed = useRef(1);
  const abort = useRef<AbortController | null>(null);
  const opts = prefs.opts;
  const setOpts = (p: Partial<ComposeOptions>) => setPrefs((x) => ({ ...x, opts: { ...x.opts, ...p } }));

  useEffect(() => saveJSON(PREFS, prefs), [prefs]);
  useEffect(() => {
    if (prefs.remember && apiKey) localStorage.setItem(KEY_STORE, apiKey); else localStorage.removeItem(KEY_STORE);
  }, [prefs.remember, apiKey]);
  useEffect(() => () => abort.current?.abort(), []);

  const items = useMemo(() => {
    const col = mine.find((c) => c.id === source);
    return col ? corpusFromEntries(col.entries, adapter) : corpusFromText(text, adapter);
  }, [source, mine, text, adapter]);
  const counts = describeCorpus(items);

  const generate = async () => {
    setError(''); setSaved(''); setBusy(true);
    try {
      if (prefs.engine === 'offline') {
        seed.current += 1;
        setScript(composeOffline(items, { ...opts, seed: seed.current }, adapter));
      } else {
        abort.current?.abort();
        abort.current = new AbortController();
        setScript(await composeWithClaude(items, opts, adapter, { apiKey, model: prefs.model, signal: abort.current.signal }));
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError' || (e as Error).name === 'APIUserAbortError') return;
      setError(e instanceof ComposeError ? e.message : `Something went wrong: ${(e as Error).message}`);
    } finally { setBusy(false); }
  };

  const save = async () => {
    if (!script) return;
    const c = await corpus.save(scriptToCollection(script, script.title));
    setSaved(`Saved as the collection “${c.name}”. Open it later from My collections and choose “Use this collection” to test it again.`);
  };

  const dir = adapter.direction;
  return (
    <Modal title={`Generate a ${adapter.name} dialogue or story`} onClose={onClose} wide>
      <div className="compose">
        <div className="compose-form">
          <div className="field">
            <label htmlFor="cmp-src">Corpus</label>
            <select id="cmp-src" value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="editor">Your text box</option>
              {mine.map((c) => <option key={c.id} value={c.id}>Collection: {c.name} ({c.entries.length})</option>)}
            </select>
            <small className="hint">{counts.sentences} sentence{counts.sentences === 1 ? '' : 's'} and {counts.words} word{counts.words === 1 ? '' : 's'} or phrase{counts.words === 1 ? '' : 's'}. One per line; <code dir="ltr">word | reading | meaning</code> works too.</small>
          </div>
          <Segmented<ScriptKind> label="What to generate" value={opts.kind} onChange={(kind) => setOpts({ kind })}
            options={[{ value: 'dialogue', label: 'Dialogue' }, { value: 'story', label: 'Story' }]} />
          <div className="grid2">
            <div className="field">
              <label htmlFor="cmp-len">Lines</label>
              <Stepper id="cmp-len" value={opts.length} min={2} max={30} onChange={(length) => setOpts({ length })} />
            </div>
            {opts.kind === 'dialogue' ? (
              <div className="field">
                <label htmlFor="cmp-sp">Speakers</label>
                <input id="cmp-sp" type="text" value={opts.speakers.join(', ')} onChange={(e) => setOpts({ speakers: e.target.value.split(',').map((s) => s.trimStart()) })} placeholder="A, B" />
              </div>
            ) : <div />}
          </div>

          <div className="field">
            <label>How</label>
            <Segmented<ComposeEngine> label="How to generate" value={prefs.engine} onChange={(engine) => setPrefs((p) => ({ ...p, engine }))}
              options={[{ value: 'offline', label: 'Arrange my sentences' }, { value: 'claude', label: 'Write new with Claude' }]} />
            <small className="hint">
              {prefs.engine === 'offline'
                ? 'Works offline. Picks sentences from your corpus that use the most of your words, keeps your order and assigns speakers. It does not write new sentences.'
                : 'Claude writes new sentences built around your words. Your corpus and these settings are sent to Anthropic with your own API key; nothing else leaves this browser.'}
            </small>
          </div>
          {prefs.engine === 'claude' && (
            <>
              <div className="grid2">
                <div className="field">
                  <label htmlFor="cmp-topic">Topic (optional)</label>
                  <input id="cmp-topic" type="text" value={opts.topic ?? ''} onChange={(e) => setOpts({ topic: e.target.value })} placeholder="At the market" />
                </div>
                <div className="field">
                  <label htmlFor="cmp-level">Level</label>
                  <select id="cmp-level" value={opts.level ?? 'beginner'} onChange={(e) => setOpts({ level: e.target.value as ComposeLevel })}>
                    <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="cmp-model">Model</label>
                <select id="cmp-model" value={prefs.model} onChange={(e) => setPrefs((p) => ({ ...p, model: e.target.value as ClaudeModel }))}>
                  {CLAUDE_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="cmp-key">Anthropic API key</label>
                <input id="cmp-key" type="password" autoComplete="off" spellCheck={false} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-ant-…" />
                <Toggle checked={prefs.remember} onChange={(remember) => setPrefs((p) => ({ ...p, remember }))} label="Remember the key in this browser" />
                <small className="hint">Create a key at console.anthropic.com. Usage is billed to that account.</small>
              </div>
            </>
          )}
          {prefs.engine === 'offline' && (
            <div className="field">
              <label htmlFor="cmp-title">Title (optional)</label>
              <input id="cmp-title" type="text" value={opts.topic ?? ''} onChange={(e) => setOpts({ topic: e.target.value })} placeholder={opts.kind === 'dialogue' ? 'Dialogue' : 'Story'} />
            </div>
          )}
          <div className="row-buttons">
            <button className="primary" disabled={busy || !items.length} onClick={() => void generate()}>
              {busy ? 'Generating…' : script ? (prefs.engine === 'offline' ? 'Arrange again' : 'Generate again') : 'Generate'}
            </button>
            {busy && prefs.engine === 'claude' && <button onClick={() => abort.current?.abort()}>Cancel</button>}
          </div>
          {error && <p className="notice error" role="alert">{error}</p>}
        </div>

        <div className="compose-result" aria-live="polite">
          {!script && !error && <p className="hint">Your {opts.kind} appears here. Corpus words are highlighted; those are the words a fill-the-gaps test blanks out.</p>}
          {script && (
            <>
              <h3 className="compose-title">{script.title}</h3>
              <ol className="script-lines">
                {script.lines.map((l, i) => (
                  <li key={i}>
                    {l.speaker && <span className="speaker">{l.speaker}</span>}
                    <span className="native" dir={dir} lang={adapter.locale} style={{ fontFamily }}><Highlighted text={l.text} targets={l.targets} /></span>
                    {(l.reading || l.meaning) && <span className="gloss">{[l.reading, l.meaning].filter(Boolean).join(' · ')}</span>}
                  </li>
                ))}
              </ol>
              <p className="hint">
                Uses {script.used.length} of {script.used.length + script.unused.length} corpus words
                {script.unused.length > 0 && <> (not used: <span dir={dir} lang={adapter.locale} style={{ fontFamily }}>{script.unused.slice(0, 12).join(', ')}</span>{script.unused.length > 12 ? ' …' : ''})</>}.
              </p>
              {script.warnings.map((w) => <p key={w} className="notice warn">{w}</p>)}
              <h4 className="panel-title">Make a recall test</h4>
              <div className="use-as">
                {USE_AS.map((u) => (
                  <button key={u.activity} onClick={() => onUse(scriptToWorksheetText(script.lines), script.title, u.activity)}>
                    <strong>{u.label}</strong><small>{u.hint}</small>
                  </button>
                ))}
              </div>
              <div className="row-buttons">
                <button onClick={() => void save()}>Save as collection</button>
                <button onClick={() => downloadText(`${fileNameFrom(script.title, 'script')}.txt`, scriptToPlainText(script, adapter), 'text/plain', false)}>Download .txt</button>
              </div>
              {saved && <p className="hint" role="status">{saved}</p>}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

/** Shows a line with its target words highlighted. */
function Highlighted({ text, targets }: { text: string; targets: string[] }) {
  if (!targets.length) return <>{text}</>;
  const esc = targets.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  const parts = text.split(new RegExp(`(${esc.join('|')})`, 'u'));
  return <>{parts.map((p, i) => (targets.includes(p) ? <mark key={i}>{p}</mark> : <span key={i}>{p}</span>))}</>;
}
