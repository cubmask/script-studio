import { useMemo, useState } from 'react';
import type { LanguageAdapter } from '../languages';
import {
  CORPUS_FIELDS, DELIMITERS, FIELD_LABELS, autoMap, detectDelimiter, foreignScriptEntries, looksLikeHeader, mergeEntries, newCollection,
  parseDelimited, positionalMapping, rowsToEntries, splitTags, textToEntries, type Collection, type ColumnMapping, type CorpusField,
  type Delimiter, type MergeResult, type TxtSplit,
} from '../corpus';
import type { CorpusApi } from './corpusState';
import { Modal } from './Modal';

interface Props { adapter: LanguageAdapter; corpus: CorpusApi; fontFamily: string; onClose: () => void; onDone: (c: Collection) => void; initialTarget?: string }

interface Loaded { name: string; text: string; kind: 'csv' | 'txt' }

export function ImportDialog({ adapter, corpus, fontFamily, onClose, onDone, initialTarget }: Props) {
  const [file, setFile] = useState<Loaded | null>(null);
  const [delimiter, setDelimiter] = useState<Delimiter>(',');
  const [hasHeader, setHasHeader] = useState(true);
  const [mapping, setMapping] = useState<ColumnMapping>(positionalMapping(0));
  const [split, setSplit] = useState<TxtSplit>('lines');
  const mine = corpus.collections.filter((c) => c.language === adapter.id);
  const [target, setTarget] = useState<string>(initialTarget && mine.some((c) => c.id === initialTarget) ? initialTarget : 'new');
  const [newName, setNewName] = useState('');
  const [policy, setPolicy] = useState<'merge' | 'keep-both'>('merge');
  const [tags, setTags] = useState('');
  const [result, setResult] = useState<{ merge: MergeResult; collection: Collection } | null>(null);
  const [error, setError] = useState('');

  const load = async (f: File | undefined) => {
    if (!f) return;
    setError(''); setResult(null);
    if (f.size > 20 * 1024 * 1024) { setError('That file is larger than 20 MB. Split it into smaller files.'); return; }
    const text = await f.text(); // read on this device; nothing is uploaded
    if (text.includes('�')) { setError('This file is not valid UTF-8. Save it as “CSV UTF-8” (or UTF-8 text) and try again.'); return; }
    const kind = /\.txt$/i.test(f.name) ? 'txt' : 'csv';
    setFile({ name: f.name, text, kind });
    setNewName(f.name.replace(/\.[^.]+$/, ''));
    if (kind === 'csv') {
      const d = /\.tsv$/i.test(f.name) ? '\t' : detectDelimiter(text);
      setDelimiter(d);
      const rows = parseDelimited(text, d);
      const header = rows.length > 0 && looksLikeHeader(rows[0]);
      setHasHeader(header);
      setMapping(header ? autoMap(rows[0]) : positionalMapping(rows[0]?.length ?? 0));
    }
  };

  const rows = useMemo(() => (file?.kind === 'csv' ? parseDelimited(file.text, delimiter) : []), [file, delimiter]);
  const columns = rows.reduce((n, r) => Math.max(n, r.length), 0);
  const extraTags = splitTags(tags);
  const parsed = useMemo(() => {
    if (!file) return null;
    if (file.kind === 'txt') return { entries: textToEntries(file.text, split, adapter, extraTags), skippedEmpty: 0 };
    return rowsToEntries(rows, mapping, hasHeader, extraTags);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, rows, mapping, hasHeader, split, adapter, tags]);
  const targetCol = mine.find((c) => c.id === target);
  const preview = useMemo(() => (parsed ? mergeEntries(targetCol?.entries ?? [], parsed.entries, policy) : null), [parsed, targetCol, policy]);
  const foreign = useMemo(() => (parsed ? foreignScriptEntries(parsed.entries, adapter) : []), [parsed, adapter]);

  const colField = (col: number): CorpusField | '' => CORPUS_FIELDS.find((f) => mapping[f] === col) ?? '';
  const setColField = (col: number, f: CorpusField | '') => setMapping((m) => {
    const n = { ...m };
    for (const k of CORPUS_FIELDS) if (n[k] === col) n[k] = -1;
    if (f) n[f] = col;
    return n;
  });

  const doImport = async () => {
    if (!parsed || !preview) return;
    const base = targetCol ?? newCollection(adapter.id, newName || 'Imported');
    const saved = await corpus.save({ ...base, entries: preview.entries });
    setResult({ merge: preview, collection: saved });
  };

  const dataRows = hasHeader ? rows.slice(1) : rows;
  return (
    <Modal title={`Import ${adapter.name} vocabulary`} onClose={onClose} wide>
      {!result && (
        <>
          <p className="hint">CSV, TSV or TXT in UTF-8. The file is read in this browser and never uploaded. Columns from the brief (Native_Text, Transliteration, Pronunciation, English, Character_Family, Topic, Level, Source, Tags) and common alternatives (Word, Kanji, Reading, Romaji, Meaning…) are matched automatically.</p>
          <input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain,text/tab-separated-values" aria-label="Choose a CSV, TSV or TXT file" onChange={(e) => void load(e.target.files?.[0])} />
          {error && <p className="notice error" role="alert">{error}</p>}
        </>
      )}

      {file && !result && file.kind === 'csv' && (
        <>
          <div className="grid2">
            <div className="field"><label htmlFor="imp-delim">Separator</label>
              <select id="imp-delim" value={delimiter} onChange={(e) => setDelimiter(e.target.value as Delimiter)}>
                {DELIMITERS.map((d) => <option key={d.label} value={d.value}>{d.label}</option>)}
              </select>
            </div>
            <label className="toggle"><input type="checkbox" checked={hasHeader} onChange={(e) => { setHasHeader(e.target.checked); setMapping(e.target.checked && rows[0] ? autoMap(rows[0]) : positionalMapping(columns)); }} /><span>First row is column names</span></label>
          </div>
          <div className="table-wrap">
            <table className="preview-table">
              <thead>
                <tr>{Array.from({ length: columns }, (_, c) => (
                  <th key={c}>
                    {hasHeader && <div className="colname">{rows[0]?.[c] ?? ''}</div>}
                    <select aria-label={`Column ${c + 1} is`} value={colField(c)} onChange={(e) => setColField(c, e.target.value as CorpusField | '')}>
                      <option value="">Not imported</option>
                      {CORPUS_FIELDS.map((f) => <option key={f} value={f}>{FIELD_LABELS[f]}</option>)}
                    </select>
                  </th>
                ))}</tr>
              </thead>
              <tbody>
                {dataRows.slice(0, 6).map((r, i) => (
                  <tr key={i}>{Array.from({ length: columns }, (_, c) => (
                    <td key={c} style={c === mapping.native ? { fontFamily } : undefined} dir="auto">{r[c] ?? ''}</td>
                  ))}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <small className="hint">Showing {Math.min(6, dataRows.length)} of {dataRows.length} rows.</small>
        </>
      )}

      {file && !result && file.kind === 'txt' && (
        <div className="field"><label htmlFor="imp-split">Make entries from</label>
          <select id="imp-split" value={split} onChange={(e) => setSplit(e.target.value as TxtSplit)}>
            <option value="lines">Each line (text | reading | meaning)</option>
            <option value="words">Every different word</option>
            <option value="characters">Every different character</option>
          </select>
        </div>
      )}

      {file && !result && parsed && preview && (
        <>
          <div className="grid2">
            <div className="field"><label htmlFor="imp-target">Add to</label>
              <select id="imp-target" value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="new">A new collection</option>
                {mine.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.entries.length})</option>)}
              </select>
            </div>
            {target === 'new'
              ? <div className="field"><label htmlFor="imp-name">Collection name</label><input id="imp-name" type="text" value={newName} onChange={(e) => setNewName(e.target.value)} /></div>
              : <div className="field"><label htmlFor="imp-policy">When an entry already exists</label>
                <select id="imp-policy" value={policy} onChange={(e) => setPolicy(e.target.value as 'merge' | 'keep-both')}>
                  <option value="merge">Keep the existing entry, fill its empty fields</option>
                  <option value="keep-both">Add it again as a separate entry</option>
                </select></div>}
          </div>
          <div className="field"><label htmlFor="imp-tags">Add tags to every entry (optional)</label><input id="imp-tags" type="text" value={tags} placeholder="e.g. lesson-3, food" onChange={(e) => setTags(e.target.value)} /></div>
          <ul className="check-list" aria-live="polite">
            <li>{parsed.entries.length} entries read{parsed.skippedEmpty ? `, ${parsed.skippedEmpty} rows skipped because the native-text column was empty` : ''}.</li>
            {mapping.native < 0 && file.kind === 'csv' && <li className="warn">Choose which column holds the native text.</li>}
            {preview.duplicates > 0 && <li>{preview.duplicates} already present{policy === 'merge' ? ': they won’t be added twice, and existing readings and meanings are kept' : ''}.</li>}
            {foreign.length > 0 && <li className="warn">{foreign.length} entries contain no {adapter.name} script, for example “{foreign.slice(0, 3).map((e) => e.native).join('”, “')}”. Check the language and the column choice.</li>}
          </ul>
          <div className="row-buttons">
            <button className="primary" disabled={!parsed.entries.length || (file.kind === 'csv' && mapping.native < 0)} onClick={() => void doImport()}>
              Import {preview.added} {preview.added === 1 ? 'entry' : 'entries'}
            </button>
            <button onClick={onClose}>Cancel</button>
          </div>
        </>
      )}

      {result && (
        <>
          <p className="notice ok" role="status">Saved “{result.collection.name}”: {result.merge.added} added{result.merge.duplicates ? `, ${result.merge.duplicates} already there` : ''}{result.merge.filled ? `, ${result.merge.filled} empty fields filled` : ''}. It now has {result.collection.entries.length} entries.</p>
          {result.merge.conflicts.length > 0 && (
            <details open><summary>{result.merge.conflicts.length} differences kept as they were</summary>
              <ul>{result.merge.conflicts.slice(0, 20).map((c, i) => <li key={i}><span style={{ fontFamily }}>{c.native}</span> · {FIELD_LABELS[c.field]}: kept “{c.kept}”, file had “{c.incoming}”</li>)}</ul>
            </details>
          )}
          <div className="row-buttons">
            <button className="primary" onClick={() => onDone(result.collection)}>Open collection</button>
            <button onClick={onClose}>Close</button>
          </div>
        </>
      )}
    </Modal>
  );
}
