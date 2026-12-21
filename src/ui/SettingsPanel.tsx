import { useRef, useState } from 'react';
import { isCellGuide, type GuideId, type WorksheetConfig } from '../engine/types';
import { resolveGuide } from '../engine/layout';
import type { LanguageAdapter } from '../languages';
import type { Presets } from './App';
import { Field, Segmented, Slider, Stepper, Toggle } from './controls';
import { presetsFromJson, presetsToJson } from '../corpus';
import { downloadText } from './service';

export const GUIDE_LABELS: Record<GuideId, string> = {
  square: 'Plain squares', cross: 'Cross-centred squares', diagonal: 'Squares with diagonals', nine: 'Nine-part squares',
  genko: 'Genkō yōshi (manuscript)', 'syllable-block': 'Syllable-block grid',
  baseline: 'Baseline + midline', ruled: 'Ruled line', 'four-line': 'Four-line (ascender / x-height / baseline / descender)',
  'three-line': 'Three-line (body, dotted middle, baseline)', connected: 'Connected-script lines', 'thai-zones': 'Thai mark zones', headline: 'Head line (shirorekha, with upper and lower mark zones)', nastaliq: 'Nastaliq lines (baseline, ascender thirds, descender)', blank: 'Blank writing space',
};

interface Props {
  cfg: WorksheetConfig; adapter: LanguageAdapter; update: (p: Partial<WorksheetConfig>) => void;
  presets: Presets; savePreset: (n: string) => void; loadPreset: (n: string) => void; deletePreset: (n: string) => void; importPresets: (p: Presets) => void;
}
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function SettingsPanel({ cfg, adapter, update, presets, savePreset, loadPreset, deletePreset, importPresets }: Props) {
  const presetFile = useRef<HTMLInputElement>(null);
  const [presetMsg, setPresetMsg] = useState('');
  const readPresets = async (f: File | undefined) => {
    if (!f) return;
    try { const p = presetsFromJson(await f.text()); importPresets(p); setPresetMsg(`Imported ${Object.keys(p).length} preset${Object.keys(p).length === 1 ? '' : 's'}.`); }
    catch (e) { setPresetMsg((e as Error).message); }
  };
  const guide = resolveGuide(cfg, adapter);
  const recommended = adapter.recommendedGuide[cfg.mode];
  const cell = isCellGuide(guide);
  const [presetName, setPresetName] = useState('');
  const isText = cfg.mode === 'text';

  return (
    <div className="panel-body">
      <h2 className="panel-title">Writing guide</h2>
      <Field label="Guide" htmlFor="guide">
        <select id="guide" value={cfg.guide === 'auto' ? 'auto' : guide} onChange={(e) => update({ guide: e.target.value as GuideId | 'auto' })}>
          <option value="auto">Recommended: {GUIDE_LABELS[recommended]}</option>
          {adapter.guides.map((g) => <option key={g} value={g}>{GUIDE_LABELS[g]}{g === recommended ? ' ★' : ''}</option>)}
        </select>
      </Field>
      <Field label="Font" htmlFor="font">
        <select id="font" value={cfg.fontId || adapter.fonts[0].id} onChange={(e) => update({ fontId: e.target.value })}>
          {adapter.fonts.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
        </select>
      </Field>
      {cell ? (
        <Field label="Cell size" htmlFor="cell"><Slider id="cell" min={8} max={40} value={cfg.cellMm} onChange={(cellMm) => update({ cellMm })} format={(v) => `${v} mm`} /></Field>
      ) : (
        <Field label="Line height" htmlFor="rowh"><Slider id="rowh" min={8} max={40} value={cfg.rowHeightMm} onChange={(rowHeightMm) => update({ rowHeightMm })} format={(v) => `${v} mm`} /></Field>
      )}
      <Field label="Character size" htmlFor="gscale" hint="Share of the cell or line the script fills">
        <Slider id="gscale" min={0.4} max={0.95} step={0.01} value={cfg.glyphScale} onChange={(glyphScale) => update({ glyphScale })} format={pct} />
      </Field>

      <h2 className="panel-title">Practice positions</h2>
      <p className="hint">{isText ? 'Each line of text gets a model row, tracing rows, then blank rows.' : 'Each row starts with model copies, then tracing, then blank space.'}</p>
      <div className="grid2">
        <Field label="Model" htmlFor="m"><Stepper id="m" min={0} max={isText ? 1 : 10} value={cfg.modelCount} onChange={(modelCount) => update({ modelCount })} /></Field>
        <Field label="Dark trace" htmlFor="d"><Stepper id="d" min={0} max={10} value={cfg.darkTraceCount} onChange={(darkTraceCount) => update({ darkTraceCount })} /></Field>
        <Field label="Light trace" htmlFor="l"><Stepper id="l" min={0} max={10} value={cfg.lightTraceCount} onChange={(lightTraceCount) => update({ lightTraceCount })} /></Field>
        <Field label={isText ? 'Blank rows' : 'Blank slots'} htmlFor="b" hint={isText ? undefined : cell ? 'Cells always fill the row' : '0 = fill the row'}>
          <Stepper id="b" min={0} max={20} value={cfg.blankCount} onChange={(blankCount) => update({ blankCount })} />
        </Field>
      </div>
      {!isText && <Field label="Rows per item" htmlFor="rows"><Stepper id="rows" min={1} max={8} value={cfg.rowsPerUnit} onChange={(rowsPerUnit) => update({ rowsPerUnit })} /></Field>}
      <Field label="Dark trace opacity" htmlFor="dop"><Slider id="dop" min={0} max={1} step={0.01} value={cfg.darkOpacity} onChange={(darkOpacity) => update({ darkOpacity })} format={pct} /></Field>
      <Field label="Light trace opacity" htmlFor="lop"><Slider id="lop" min={0} max={1} step={0.01} value={cfg.lightOpacity} onChange={(lightOpacity) => update({ lightOpacity })} format={pct} /></Field>
      <Field label="Trace style" htmlFor="ts">
        <Segmented label="Trace style" value={cfg.traceStyle} onChange={(traceStyle) => update({ traceStyle })}
          options={[{ value: 'fill', label: 'Faded' }, { value: 'outline', label: 'Outline' }, { value: 'dotted', label: 'Dotted' }]} />
      </Field>

      <h2 className="panel-title">Page</h2>
      <div className="grid2">
        <Field label="Paper" htmlFor="paper">
          <select id="paper" value={cfg.paper} onChange={(e) => update({ paper: e.target.value as WorksheetConfig['paper'] })}>
            <option value="a4">A4</option><option value="letter">US Letter</option>
          </select>
        </Field>
        <Field label="Orientation" htmlFor="ori">
          <select id="ori" value={cfg.orientation} onChange={(e) => update({ orientation: e.target.value as WorksheetConfig['orientation'] })}>
            <option value="portrait">Portrait</option><option value="landscape">Landscape</option>
          </select>
        </Field>
      </div>
      <Field label="Header" htmlFor="hdr">
        <select id="hdr" value={cfg.header} onChange={(e) => update({ header: e.target.value as WorksheetConfig['header'] })}>
          <option value="both">Title + name, date, class</option><option value="title">Title only</option>
          <option value="fields">Name, date, class only</option><option value="none">None</option>
        </select>
      </Field>
      {(cfg.header === 'both' || cfg.header === 'title') && (
        <Field label="Title" htmlFor="title"><input id="title" type="text" value={cfg.title} placeholder={`${adapter.name} practice`} onChange={(e) => update({ title: e.target.value })} /></Field>
      )}
      <Toggle checked={cfg.pageNumbers} onChange={(pageNumbers) => update({ pageNumbers })} label="Page numbers" />

      <h2 className="panel-title">Pronunciation and meaning</h2>
      <Field label="Readings, romanisation and meanings" htmlFor="ann">
        <select id="ann" value={cfg.annotation} onChange={(e) => update({ annotation: e.target.value as WorksheetConfig['annotation'] })}>
          <option value="above">Above each item</option><option value="below">Below each item</option>
          <option value="beside">Beside each item</option><option value="key">In an answer key at the end</option>
          <option value="none">Hidden</option>
        </select>
      </Field>
      <Toggle checked={cfg.showPronunciation} onChange={(showPronunciation) => update({ showPronunciation })} label="Show pronunciation" />
      <Toggle checked={cfg.showTransliteration} onChange={(showTransliteration) => update({ showTransliteration })} label="Show transliteration" />
      <Toggle checked={cfg.showMeaning} onChange={(showMeaning) => update({ showMeaning })} label="Show meaning" />
      <small className="hint">Turn one off to leave that part out of the worksheet. Your text keeps it, so you can turn it back on.</small>
      {adapter.transliteration ? (
        <>
          <Toggle checked={cfg.transliterate} onChange={(transliterate) => update({ transliterate })} label={`Add automatic ${adapter.transliteration.name}`} />
          <small className="hint">{adapter.transliteration.note}</small>
        </>
      ) : (
        <small className="hint">{adapter.capabilities.transliteration.note}</small>
      )}

      <details className="advanced">
        <summary>Advanced</summary>
        <Field label="Margins" htmlFor="mar"><Slider id="mar" min={5} max={30} value={cfg.marginMm} onChange={(marginMm) => update({ marginMm })} format={(v) => `${v} mm`} /></Field>
        {!cell && <Field label="Space between copies" htmlFor="gap"><Slider id="gap" min={0.1} max={2} step={0.05} value={cfg.slotGap} onChange={(slotGap) => update({ slotGap })} format={pct} /></Field>}
      </details>

      <h2 className="panel-title">Presets</h2>
      <div className="preset-row">
        <input type="text" aria-label="Preset name" placeholder="Preset name" value={presetName} onChange={(e) => setPresetName(e.target.value)} />
        <button disabled={!presetName.trim()} onClick={() => { savePreset(presetName.trim()); setPresetName(''); }}>Save preset</button>
      </div>
      {Object.keys(presets).length > 0 && (
        <ul className="preset-list">
          {Object.keys(presets).map((n) => (
            <li key={n}><button className="link" onClick={() => loadPreset(n)}>{n}</button><button className="link danger" aria-label={`Delete preset ${n}`} onClick={() => deletePreset(n)}>×</button></li>
          ))}
        </ul>
      )}
      <div className="row-buttons">
        <button disabled={!Object.keys(presets).length} onClick={() => downloadText('script-studio-presets.json', presetsToJson(presets), 'application/json')}>Export presets</button>
        <button onClick={() => presetFile.current?.click()}>Import presets…</button>
        <input ref={presetFile} type="file" accept=".json,application/json" hidden onChange={(e) => { void readPresets(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      {presetMsg && <small className="hint" role="status">{presetMsg}</small>}
    </div>
  );
}
