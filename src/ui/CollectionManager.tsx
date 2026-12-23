import { useMemo, useState } from 'react';
import type { LanguageAdapter } from '../languages';
import {
  collectionToCsv, entriesToWorksheetText, entryKey, facets, filterEntries, findDuplicates, newCollection, newId, splitTags, textToEntries,
  TEXT_FIELDS, FIELD_LABELS, mergeEntries, type Collection, type CorpusEntry, type EntryFilter, type TextField, type TxtSplit,
} from '../corpus';
import type { CorpusApi } from './corpusState';
import { Modal } from './Modal';
import { AnkiExport } from './AnkiExport';
import { downloadText } from './service';
import { fileNameFrom } from './fileName';

interface Props {
  adapter: LanguageAdapter; corpus: CorpusApi; fontFamily: string; editorText: string; initialId?: string;
  onClose: () => void; onUse: (text: string, append: boolean, name: string) => void; onImport: (targetId?: string) => void;
}

const SHOWN = ['transliteration', 'pronunciation', 'english', 'topic', 'level'] as const;
const MAX_ROWS = 300;

export function CollectionManager({ adapter, corpus, fontFamily, editorText, initialId, onClose, onUse, onImport }: Props) {
  const mine = corpus.collections.filter((c) => c.language === adapter.id);
  const [selId, setSelId] = useState(initialId && mine.some((c) => c.id === initialId) ? initialId : mine[0]?.id ?? '');
  const sel = mine.find((c) => c.id === selId);
  const [filter, setFilter] = useState<EntryFilter>({});
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [newNative, setNewNative] = useState('');
  const [extract, setExtract] = useState<TxtSplit>('words');
  const [note, setNote] = useState('');

  const entries = sel?.entries ?? [];
  const shown = useMemo(() => filterEntries(entries, filter), [entries, filter]);
  const fac = useMemo(() => facets(entries), [entries]);
  const dups = useMemo(() => findDuplicates(entries), [entries]);
  const filtered = Object.values(filter).some(Boolean);

  const save = (c: Collection) => void corpus.save(c);
  const setEntries = (es: CorpusEntry[]) => sel && save({ ...sel, entries: es });
  const editEntry = (id: string, patch: Partial<CorpusEntry>) => setEntries(entries.map((e) => {
    if (e.id !== id) return e;
    const n = { ...e, ...patch };
    for (const f of TEXT_FIELDS) if (n[f] === '') delete n[f];
    return n;
  }));
  const create = (name: string, es: CorpusEntry[] = []) => {
    const c = newCollection(adapter.id, name, es);
    void corpus.save(c).then(() => { setSelId(c.id); setFilter({}); setChecked(new Set()); });
  };
  const addFromEditor = () => {
    if (!sel) return;
    const r = mergeEntries(entries, textToEntries(editorText, extract, adapter));
    setEntries(r.entries);
    setNote(`${r.added} added from your text${r.duplicates ? `, ${r.duplicates} were already in the collection` : ''}.`);
  };

  return (
    <Modal title={`My ${adapter.name} collections`} onClose={onClose} wide>
      {!corpus.persistent && corpus.ready && <p className="notice warn">This browser won’t let the app store data, so collections last only until the tab closes. Export them as CSV to keep them.</p>}
      <div className="manager">
        <aside className="collections-list" aria-label="Collections">
          <ul>
            {mine.map((c) => (
              <li key={c.id}><button className={c.id === selId ? 'on' : ''} aria-current={c.id === selId} onClick={() => { setSelId(c.id); setFilter({}); setChecked(new Set()); setConfirmDelete(false); setNote(''); }}>
                <span>{c.name}</span><small>{c.entries.length}</small>
              </button></li>
            ))}
          </ul>
          {!mine.length && <p className="hint">No collections yet.</p>}
          <div className="row-buttons">
            <button onClick={() => create(`My ${adapter.name.split(' ')[0]} words`)}>New collection</button>
            <button onClick={() => onImport(sel?.id)}>Import file…</button>
          </div>
        </aside>

        {sel && (
          <section className="collection" aria-label={sel.name}>
            <div className="field"><label htmlFor="col-name">Name</label>
              <input id="col-name" type="text" defaultValue={sel.name} key={sel.id} onBlur={(e) => e.target.value.trim() && e.target.value !== sel.name && save({ ...sel, name: e.target.value.trim() })} />
            </div>

            <div className="filters">
              <input type="search" aria-label="Search entries" placeholder="Search text, readings, meanings, tags" value={filter.query ?? ''} onChange={(e) => setFilter({ ...filter, query: e.target.value })} />
              {([['tag', 'Tag', fac.tags], ['topic', 'Topic', fac.topics], ['level', 'Level', fac.levels], ['family', 'Family', fac.families]] as const).map(([k, label, opts]) => opts.length > 0 && (
                <select key={k} aria-label={`Filter by ${label.toLowerCase()}`} value={filter[k] ?? ''} onChange={(e) => setFilter({ ...filter, [k]: e.target.value || undefined })}>
                  <option value="">Any {label.toLowerCase()}</option>
                  {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ))}
            </div>
            <p className="hint" aria-live="polite">
              {filtered ? `${shown.length} of ${entries.length} entries match.` : `${entries.length} entries.`}
              {dups.size > 0 && ` ${dups.size} texts appear more than once (marked “twice”).`}
              {shown.length > MAX_ROWS && ` Showing the first ${MAX_ROWS}; all ${shown.length} are used for worksheets and exports.`}
            </p>

            <div className="row-buttons">
              <button className="primary" disabled={!shown.length} onClick={() => onUse(entriesToWorksheetText(shown), false, sel.name)}>Use {filtered ? 'these' : 'all'} in worksheet</button>
              <button disabled={!shown.length} onClick={() => onUse(entriesToWorksheetText(shown), true, sel.name)}>Add to my text</button>
              {filtered && <button disabled={!shown.length} onClick={() => create(`${sel.name} (${[filter.tag, filter.topic, filter.level, filter.family, filter.query].filter(Boolean).join(', ')})`, shown.map((e) => ({ ...e, id: newId(), tags: [...e.tags] })))}>Save these as a new set</button>}
              <button disabled={!entries.length} onClick={() => downloadText(`${fileNameFrom(sel.name, 'collection')}.csv`, collectionToCsv(shown))}>Export CSV</button>
            </div>

            <div className="table-wrap">
              <table className="entries">
                <thead><tr>
                  <th><input type="checkbox" aria-label="Select all shown" checked={shown.length > 0 && shown.every((e) => checked.has(e.id))} onChange={(e) => setChecked(e.target.checked ? new Set(shown.map((x) => x.id)) : new Set())} /></th>
                  <th>Native text</th>{SHOWN.map((f) => <th key={f}>{FIELD_LABELS[f]}</th>)}<th>Tags</th>
                </tr></thead>
                <tbody>
                  <tr className="add-row">
                    <td />
                    <td colSpan={SHOWN.length + 2}>
                      <form onSubmit={(e) => { e.preventDefault(); const v = newNative.trim(); if (!v) return; const parts = v.split('|').map((p) => p.trim()); setEntries([...entries, { id: newId(), native: adapter.normalize(parts[0]), tags: filter.tag ? [filter.tag] : [], ...(parts[1] ? { pronunciation: parts[1] } : {}), ...(parts[2] ? { english: parts[2] } : {}) }]); setNewNative(''); }}>
                        <input type="text" aria-label="New entry" placeholder="Add an entry: text | reading | meaning" value={newNative} onChange={(e) => setNewNative(e.target.value)} dir="auto" style={{ fontFamily }} />
                        <button type="submit" disabled={!newNative.trim()}>Add</button>
                      </form>
                    </td>
                  </tr>
                  {shown.slice(0, MAX_ROWS).map((e) => (
                    <tr key={e.id}>
                      <td><input type="checkbox" aria-label={`Select ${e.native}`} checked={checked.has(e.id)} onChange={(ev) => { const n = new Set(checked); if (ev.target.checked) n.add(e.id); else n.delete(e.id); setChecked(n); }} /></td>
                      <td className="native-cell" style={{ fontFamily }} dir={adapter.direction} lang={adapter.locale}>
                        <input type="text" aria-label="Native text" defaultValue={e.native} onBlur={(ev) => { const v = adapter.normalize(ev.target.value.trim()); if (v && v !== e.native) editEntry(e.id, { native: v }); }} />
                        {(dups.get(entryKey(e.native)) ?? 0) > 1 && <span className="badge">twice</span>}
                      </td>
                      {SHOWN.map((f: TextField) => (
                        <td key={f}><input type="text" aria-label={FIELD_LABELS[f]} defaultValue={e[f] ?? ''} dir="auto" onBlur={(ev) => { const v = ev.target.value.trim(); if (v !== (e[f] ?? '')) editEntry(e.id, { [f]: v }); }} /></td>
                      ))}
                      <td><input type="text" aria-label="Tags" defaultValue={e.tags.join(', ')} onBlur={(ev) => { const t = splitTags(ev.target.value); if (t.join() !== e.tags.join()) editEntry(e.id, { tags: t }); }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {checked.size > 0 && (
              <div className="row-buttons">
                <button className="danger" onClick={() => { setEntries(entries.filter((e) => !checked.has(e.id))); setChecked(new Set()); }}>Delete {checked.size} selected</button>
              </div>
            )}

            <details>
              <summary>Add from the text in the editor</summary>
              <div className="row-buttons">
                <select aria-label="What to extract" value={extract} onChange={(e) => setExtract(e.target.value as TxtSplit)}>
                  <option value="lines">Each line</option><option value="words">Every different word</option><option value="characters">Every different character</option>
                </select>
                <button disabled={!editorText.trim()} onClick={addFromEditor}>Add to this collection</button>
              </div>
              {note && <p className="hint" role="status">{note}</p>}
            </details>

            <AnkiExport entries={shown} adapter={adapter} name={sel.name} />

            <div className="row-buttons danger-zone">
              {!confirmDelete
                ? <button className="danger" onClick={() => setConfirmDelete(true)}>Delete collection…</button>
                : <>
                  <span>Delete “{sel.name}” and its {entries.length} entries from this browser? This can’t be undone.</span>
                  <button className="danger" onClick={() => { void corpus.remove(sel.id); setSelId(mine.find((c) => c.id !== sel.id)?.id ?? ''); setConfirmDelete(false); }}>Delete</button>
                  <button onClick={() => setConfirmDelete(false)}>Keep it</button>
                </>}
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
}
