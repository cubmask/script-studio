import { useState } from 'react';
import type { LanguageAdapter } from '../languages';
import { entriesToWorksheetText, newCollection, textToEntries, type Collection } from '../corpus';
import type { CorpusApi } from './corpusState';
import { CollectionManager } from './CollectionManager';
import { ImportDialog } from './ImportDialog';

interface Props { adapter: LanguageAdapter; corpus: CorpusApi; fontFamily: string; text: string; title: string; onUse: (text: string, append: boolean, name: string) => void; onSaved: (name: string) => void }

/** "My collections" block in the Content panel: pick a saved set, import a file, or save the editor text as a set. */
export function CollectionsBar({ adapter, corpus, fontFamily, text, title, onUse, onSaved }: Props) {
  const mine = corpus.collections.filter((c) => c.language === adapter.id);
  const [selId, setSelId] = useState('');
  // Until one is picked, show the collection the worksheet is named after, so the list and the title agree.
  const sel = mine.find((c) => c.id === selId) ?? mine.find((c) => c.name === title) ?? mine[mine.length - 1];
  const [dialog, setDialog] = useState<null | { kind: 'import'; target?: string } | { kind: 'manage'; id?: string }>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');

  const saveText = async () => {
    const entries = textToEntries(text, 'lines', adapter);
    const c = await corpus.save(newCollection(adapter.id, name || `My ${adapter.name.split(' ')[0]} set`, entries));
    setSelId(c.id); setSaving(false); setName(''); setMsg(`Saved “${c.name}” with ${entries.length} entries.`);
    onSaved(c.name);
  };
  const opened = (c: Collection) => { setSelId(c.id); setDialog({ kind: 'manage', id: c.id }); };

  return (
    <div className="library collections">
      <label htmlFor="my-col" className="panel-title">My collections</label>
      {mine.length > 0 ? (
        <>
          <select id="my-col" value={sel?.id ?? ''} onChange={(e) => setSelId(e.target.value)}>
            {mine.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.entries.length})</option>)}
          </select>
          <div className="row-buttons">
            <button className="primary-soft" disabled={!sel?.entries.length} onClick={() => sel && onUse(entriesToWorksheetText(sel.entries), false, sel.name)}>Use this collection</button>
            <button onClick={() => setDialog({ kind: 'manage', id: sel?.id })}>Manage…</button>
          </div>
        </>
      ) : <small className="hint">Import a CSV or TXT file, or save your text, to build your own sets. They stay in this browser.</small>}
      <div className="row-buttons">
        <button onClick={() => setDialog({ kind: 'import' })}>Import CSV / TXT…</button>
        <button disabled={!text.trim()} onClick={() => setSaving((s) => !s)}>Save my text as a set</button>
      </div>
      {saving && (
        <form className="preset-row" onSubmit={(e) => { e.preventDefault(); void saveText(); }}>
          <input type="text" aria-label="Set name" placeholder="Set name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <button type="submit">Save</button>
        </form>
      )}
      {msg && <small className="hint" role="status">{msg}</small>}

      {dialog?.kind === 'import' && (
        <ImportDialog adapter={adapter} corpus={corpus} fontFamily={fontFamily} initialTarget={dialog.target} onClose={() => setDialog(null)} onDone={opened} />
      )}
      {dialog?.kind === 'manage' && (
        <CollectionManager adapter={adapter} corpus={corpus} fontFamily={fontFamily} editorText={text} initialId={dialog.id}
          onClose={() => setDialog(null)} onImport={(target) => setDialog({ kind: 'import', target })}
          onUse={(t, append, name) => { onUse(t, append, name); setDialog(null); }} />
      )}
    </div>
  );
}
