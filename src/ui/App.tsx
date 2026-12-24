import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CONFIG, type DocumentModel, type LanguageId, type WorksheetConfig } from '../engine/types';
import { LANGUAGES } from '../languages';
import { ensureFonts, ensureStrokes, generate } from '../engine/generate';
import { registry, strokesFor, loadJSON, saveJSON } from './service';
import { ContentPanel } from './ContentPanel';
import { SettingsPanel } from './SettingsPanel';
import { PreviewPanel } from './PreviewPanel';
import { useCorpus } from './corpusState';
import { titleForOtherText } from './title';

type Tab = 'content' | 'settings' | 'preview';
type Theme = 'light' | 'dark';
export type Presets = Record<string, WorksheetConfig>;

const initialTexts = () => Object.fromEntries(Object.values(LANGUAGES).map((a) => [a.id, a.samples.word])) as Record<LanguageId, string>;

export function withLanguage(cfg: WorksheetConfig, language: LanguageId): WorksheetConfig {
  const a = LANGUAGES[language];
  return { ...cfg, language, guide: 'auto', fontId: a.fonts[0].id, marks: 'show', nativeDigits: false, ...DEFAULT_SIZE, ...a.defaults };
}
const DEFAULT_SIZE = { cellMm: DEFAULT_CONFIG.cellMm, rowHeightMm: DEFAULT_CONFIG.rowHeightMm, glyphScale: DEFAULT_CONFIG.glyphScale };

export function App() {
  const [cfg, setCfg] = useState<WorksheetConfig>(() => ({ ...DEFAULT_CONFIG, ...loadJSON('ss.config', withLanguage(DEFAULT_CONFIG, 'japanese')) }));
  const [texts, setTexts] = useState<Record<LanguageId, string>>(() => loadJSON('ss.texts', initialTexts()));
  // Each language keeps its own title, as it keeps its own text.
  const [titles, setTitles] = useState<Partial<Record<LanguageId, string>>>(() => loadJSON('ss.titles', {}));
  const [presets, setPresets] = useState<Presets>(() => loadJSON('ss.presets', {}));
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('ss.theme') as Theme) ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [tab, setTab] = useState<Tab>('content');
  const [doc, setDoc] = useState<(DocumentModel & { unitCount: number }) | null>(null);
  const [status, setStatus] = useState<{ busy: boolean; error?: string }>({ busy: true });
  const genId = useRef(0);
  const corpus = useCorpus();

  useEffect(() => saveJSON('ss.config', cfg), [cfg]);
  useEffect(() => saveJSON('ss.texts', texts), [texts]);
  useEffect(() => setTitles((all) => ({ ...all, [cfg.language]: cfg.title })), [cfg.language, cfg.title]);
  useEffect(() => saveJSON('ss.titles', titles), [titles]);
  useEffect(() => saveJSON('ss.presets', presets), [presets]);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('ss.theme', theme); }, [theme]);

  const text = texts[cfg.language] ?? '';
  const adapter = LANGUAGES[cfg.language];

  // Regenerate the layout model (debounced). Preview and PDF both draw this same model.
  useEffect(() => {
    const id = ++genId.current;
    setStatus((s) => ({ ...s, busy: true }));
    const t = setTimeout(async () => {
      try {
        const strokes = strokesFor(LANGUAGES[cfg.language]);
        await Promise.all([ensureFonts(registry, cfg), ensureStrokes(strokes, text, cfg, registry)]);
        if (id !== genId.current) return;
        const d = generate(registry, text, cfg, strokes);
        if (id !== genId.current) return;
        setDoc(d);
        setStatus({ busy: false });
      } catch (e) {
        if (id === genId.current) setStatus({ busy: false, error: (e as Error).message });
      }
    }, 160);
    return () => clearTimeout(t);
  }, [cfg, text]);

  const update = useCallback((patch: Partial<WorksheetConfig>) => setCfg((c) => ({ ...c, ...patch })), []);
  const setLanguage = useCallback((l: LanguageId) => setCfg((c) => (c.language === l ? withLanguage(c, l) : { ...withLanguage(c, l), title: titles[l] ?? '' })), [titles]);
  const setText = useCallback((t: string) => setTexts((all) => ({ ...all, [cfg.language]: t })), [cfg.language]);
  const reset = useCallback(() => {
    // The text stays, so a title that came from its collection stays too.
    const fromCollection = titleForOtherText(cfg.title, corpus.collections.map((c) => c.name)) !== cfg.title;
    setCfg(withLanguage({ ...DEFAULT_CONFIG, mode: cfg.mode, title: fromCollection ? cfg.title : '' }, cfg.language));
  }, [cfg.language, cfg.mode, cfg.title, corpus.collections]);
  const savePreset = useCallback((name: string) => setPresets((p) => ({ ...p, [name]: cfg })), [cfg]);
  const loadPreset = useCallback((name: string) => { const p = presets[name]; if (p) setCfg({ ...DEFAULT_CONFIG, ...p }); }, [presets]);
  const deletePreset = useCallback((name: string) => setPresets((p) => { const n = { ...p }; delete n[name]; return n; }), []);
  const importPresets = useCallback((incoming: Presets) => setPresets((p) => ({ ...p, ...incoming })), []);

  const tabs: { id: Tab; label: string }[] = useMemo(() => [
    { id: 'content', label: 'Content' }, { id: 'settings', label: 'Settings' }, { id: 'preview', label: 'Preview' },
  ], []);

  return (
    <div className="app" data-tab={tab}>
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true" />
          <h1>Script Studio</h1>
          <span className="tagline">worksheet generator</span>
        </div>
        <nav className="tabs" aria-label="Workspace sections">
          {tabs.map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </nav>
        <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title="Toggle theme">
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </header>
      <main className="workspace">
        <section className="panel content-panel" aria-label="Content">
          <ContentPanel cfg={cfg} adapter={adapter} text={text} setText={setText} setLanguage={setLanguage} update={update} unitCount={doc?.unitCount ?? 0} corpus={corpus} />
        </section>
        <section className="panel settings-panel" aria-label="Worksheet settings">
          <SettingsPanel cfg={cfg} adapter={adapter} update={update} presets={presets} savePreset={savePreset} loadPreset={loadPreset} deletePreset={deletePreset} importPresets={importPresets} />
        </section>
        <section className="panel preview-panel" aria-label="Live preview">
          <PreviewPanel doc={doc} status={status} onReset={reset} />
        </section>
      </main>
    </div>
  );
}
