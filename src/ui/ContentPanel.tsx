import { useRef, useState } from 'react';
import { PracticeDialog } from './practice/PracticeDialog';
import { ComposeDialog } from './ComposeDialog';
import { ACTIVITY_NAMES } from '../engine/layout';
import type { LanguageId, PracticeMode, WorksheetConfig } from '../engine/types';
import { LANGUAGES, LANGUAGE_REGIONS, type LanguageAdapter } from '../languages';
import { fontFileFor } from '../engine/generate';
import { fontFamilyFor } from './service';
import { Segmented, Toggle } from './controls';
import { LibraryPicker } from './LibraryPicker';
import { CollectionsBar } from './CollectionsBar';
import { titleForCollection, titleForOtherText } from './title';
import type { CorpusApi } from './corpusState';

interface Props {
  cfg: WorksheetConfig; adapter: LanguageAdapter; text: string; unitCount: number; corpus: CorpusApi;
  setText: (t: string) => void; setLanguage: (l: LanguageId) => void; update: (p: Partial<WorksheetConfig>) => void;
}

const MODES: { value: PracticeMode; label: string }[] = [
  { value: 'character', label: 'Characters' }, { value: 'word', label: 'Words' }, { value: 'text', label: 'Text' },
];
const ACTIVITY_HINTS: Record<WorksheetConfig['activity'], string> = {
  trace: 'Model, tracing and blank positions as set in Settings.',
  recall: 'No model: each row starts with the reading or meaning, and the answers go in a key at the end.',
  recognition: 'Each item once, with lines to write its sound and meaning; answers in a key.',
  dictation: 'Numbered blank rows to write what you hear; the items are in the key. Use “Listen and write” to have them read aloud.',
  progressive: 'Three parts on one sheet: trace, copy from a model, then write from memory.',
  cloze: 'Each line with its {marked} words blanked out, a word bank, and a row to write the whole line; answers in a key. Lines without marks lose their longest word.',
};
const UNIT_NAME: Record<PracticeMode, string> = { character: 'character', word: 'word', text: 'line' };

export function ContentPanel({ cfg, adapter, text, unitCount, corpus, setText, setLanguage, update }: Props) {
  const fontFamily = `${fontFamilyFor(fontFileFor(cfg))}, system-ui, sans-serif`;
  const fileRef = useRef<HTMLInputElement>(null);
  const [practising, setPractising] = useState(false);
  const [composing, setComposing] = useState(false);
  const titleWithoutCollection = titleForOtherText(cfg.title, corpus.collections.map((c) => c.name));
  /** Puts text that is not from a collection in the editor, in place of what was there. */
  const replaceText = (t: string) => {
    update({ title: titleWithoutCollection });
    setText(t);
  };
  const openFile = async (f: File | undefined) => {
    if (!f) return;
    const t = await f.text(); // read locally; nothing is uploaded
    replaceText(t.replace(/^﻿/, ''));
  };
  return (
    <div className="panel-body">
      <h2 className="panel-title">Language</h2>
      <div className="lang-regions" role="radiogroup" aria-label="Language">
        {LANGUAGE_REGIONS.map(({ region, languages }) => (
          <section key={region} className="lang-region" aria-label={region}>
            <h3 className="lang-region-title">{region}</h3>
            <div className="lang-grid">
              {languages.map((id) => {
                const a = LANGUAGES[id];
                return (
                  <button key={id} role="radio" aria-checked={cfg.language === id} className={cfg.language === id ? 'lang on' : 'lang'} onClick={() => setLanguage(id)}>
                    <span className="native" lang={a.locale} dir={a.direction}>{a.nativeName}</span>
                    <span className="english">{a.name}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <LibraryPicker adapter={adapter} onLoad={(set, append) => {
        update({ mode: set.mode, guide: 'auto' });
        if (append && text.trim()) setText(`${text.replace(/\s+$/, '')}\n${set.lines}`);
        else replaceText(set.lines);
      }} />

      <CollectionsBar adapter={adapter} corpus={corpus} fontFamily={fontFamily} text={text} title={cfg.title} onSaved={(name) => update({ title: titleForCollection(titleWithoutCollection, name, true) })} onUse={(lines, append, name) => {
        const added = append && !!text.trim();
        update({ title: titleForCollection(cfg.title, name, added), ...(cfg.mode === 'text' ? { mode: 'word', guide: 'auto' } : {}) });
        setText(added ? `${text.replace(/\s+$/, '')}\n${lines}` : lines);
      }} />

      <h2 className="panel-title">Practice</h2>
      <Segmented label="Practice mode" value={cfg.mode} options={MODES} onChange={(mode) => update({ mode, guide: 'auto' })} />
      <div className="field">
        <label htmlFor="activity">Activity</label>
        <select id="activity" value={cfg.activity} onChange={(e) => {
          const activity = e.target.value as WorksheetConfig['activity'];
          update(activity === 'cloze' && cfg.mode !== 'text' ? { activity, mode: 'text', guide: 'auto' } : { activity });
        }}>
          {(Object.keys(ACTIVITY_NAMES) as WorksheetConfig['activity'][]).map((k) => <option key={k} value={k}>{ACTIVITY_NAMES[k]}</option>)}
        </select>
        <small className="hint">{ACTIVITY_HINTS[cfg.activity]}</small>
      </div>
      {adapter.capabilities.strokeOrder.supported
        ? <>
            <Toggle checked={cfg.strokeOrder} onChange={(strokeOrder) => update({ strokeOrder })} label={`Stroke-order strip above each item (${adapter.id === 'japanese' ? 'KanjiVG' : 'writing guide'})`} />
            {cfg.strokeOrder && cfg.activity !== 'trace' && cfg.activity !== 'progressive' && (
              <small className="hint">Stroke-order strips appear only in the Tracing and Progressive activities, because the others test recall.</small>
            )}
          </>
        : null}
      <button className="practise-btn" onClick={() => setComposing(true)}>Generate a dialogue or story from my words…</button>
      {composing && (
        <ComposeDialog adapter={adapter} corpus={corpus} text={text} fontFamily={fontFamily} onClose={() => setComposing(false)}
          onUse={(lines, title, activity) => {
            update({ mode: 'text', guide: 'auto', activity, title });
            setText(lines);
            setComposing(false);
          }} />
      )}
      <button className="practise-btn" onClick={() => setPractising(true)}>Practise on screen: write, recognise, listen…</button>
      {practising && <PracticeDialog cfg={cfg} adapter={adapter} text={text} fontFamily={fontFamily} onClose={() => setPractising(false)} />}

      <div className="editor-head">
        <label htmlFor="content-text" className="panel-title">Your text</label>
        <span className="count" aria-live="polite">{unitCount} {UNIT_NAME[cfg.mode]}{unitCount === 1 ? '' : 's'}</span>
      </div>
      <textarea
        id="content-text" className="editor" value={text} onChange={(e) => setText(e.target.value)}
        dir={adapter.direction} lang={adapter.locale} spellCheck={false}
        style={{ fontFamily }}
        placeholder={`Type or paste ${adapter.name} here…`} rows={9}
      />
      <p className="hint">
        One item per line. Add a reading and meaning with bars: <code dir="ltr">word | reading | meaning</code>, a dialogue speaker as a fourth field and a transliteration as a fifth: <code dir="ltr">word | notes | meaning | speaker | translit</code>. Mark words to test with <code dir="ltr">{"{braces}"}</code>. Readings are printed exactly as you type them.
      </p>
      <div className="row-buttons">
        <button onClick={() => replaceText(adapter.samples[cfg.mode])}>Load {cfg.mode} sample</button>
        <button onClick={() => fileRef.current?.click()}>Open .txt</button>
        <button onClick={() => replaceText('')}>Clear</button>
        <input ref={fileRef} type="file" accept=".txt,text/plain" hidden onChange={(e) => { void openFile(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      {cfg.mode !== 'text' && <Toggle checked={cfg.dedupe} onChange={(dedupe) => update({ dedupe })} label="Remove duplicates (keeps first-seen order)" />}
      {adapter.marks && (
        <div className="field">
          <label htmlFor="marks">{adapter.marks.label}</label>
          <select id="marks" value={cfg.marks} onChange={(e) => update({ marks: e.target.value as WorksheetConfig['marks'] })}>
            <option value="show">As typed</option>
            {adapter.marks.partialLabel && <option value="partial">{adapter.marks.partialLabel}</option>}
            <option value="hide">Hide all</option>
            <option value="progressive">Each item with, then without</option>
          </select>
          {adapter.marks.note && <small className="hint">{adapter.marks.note}</small>}
        </div>
      )}
      {adapter.digits && (
        <Toggle checked={cfg.nativeDigits} onChange={(nativeDigits) => update({ nativeDigits })} label={`Write numbers with ${adapter.name.split(' ')[0]} digits (${adapter.digits.slice(1, 4)}…)`} />
      )}

      <details className="about">
        <summary>About {adapter.name} in this release</summary>
        <ul>{adapter.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        <ul className="caps">
          <li><strong>Stroke order:</strong> {adapter.capabilities.strokeOrder.note}</li>
          <li><strong>Transliteration:</strong> {adapter.capabilities.transliteration.note}</li>
          <li><strong>Audio:</strong> {adapter.capabilities.audio.note}</li>
        </ul>
      </details>
    </div>
  );
}
