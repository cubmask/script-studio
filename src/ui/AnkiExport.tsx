import { useMemo, useState } from 'react';
import type { LanguageAdapter } from '../languages';
import { buildAnkiCsv, CARD_TYPES, type CardType, type CorpusEntry } from '../corpus';
import { downloadText } from './service';
import { fileNameFrom } from './fileName';

export function AnkiExport({ entries, adapter, name }: { entries: CorpusEntry[]; adapter: LanguageAdapter; name: string }) {
  const [types, setTypes] = useState<CardType[]>(['char-sound', 'word-meaning', 'write-from-memory']);
  const [headers, setHeaders] = useState(true);
  const [deck, setDeck] = useState(`${adapter.name.split(' ')[0]}::${name}`);
  const all = useMemo(() => buildAnkiCsv(entries, adapter, { types: CARD_TYPES.map((t) => t.id), ankiHeaders: false }), [entries, adapter]);
  const chosen = useMemo(() => buildAnkiCsv(entries, adapter, { types, ankiHeaders: headers, deck }), [entries, adapter, types, headers, deck]);
  const toggle = (t: CardType, on: boolean) => setTypes((ts) => (on ? [...ts, t] : ts.filter((x) => x !== t)));
  return (
    <section className="anki" aria-label="Anki export">
      <h3>Anki cards</h3>
      <p className="hint">Exports the {entries.length} entries shown. Cards that need data an entry doesn’t have are left out and counted.</p>
      <ul className="card-types">
        {CARD_TYPES.map((t) => {
          const p = all.perType[t.id];
          return (
            <li key={t.id}>
              <label className="toggle">
                <input type="checkbox" checked={types.includes(t.id)} onChange={(e) => toggle(t.id, e.target.checked)} />
                <span>{t.label} <small className="hint">{p.made} card{p.made === 1 ? '' : 's'}{p.skipped ? ` · ${p.skipped} skipped (need ${t.needs})` : ''}</small></span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="grid2">
        <div className="field"><label htmlFor="anki-deck">Deck</label><input id="anki-deck" type="text" value={deck} onChange={(e) => setDeck(e.target.value)} disabled={!headers} /></div>
        <label className="toggle"><input type="checkbox" checked={headers} onChange={(e) => setHeaders(e.target.checked)} /><span>Anki file headers (Anki 2.1.54 or later)</span></label>
      </div>
      <div className="row-buttons">
        <button className="primary" disabled={!chosen.cards} onClick={() => downloadText(`${fileNameFrom(name, 'collection')}-anki.csv`, chosen.csv, 'text/csv', !headers)}>Download Anki CSV ({chosen.cards} cards)</button>
      </div>
      <details>
        <summary>How to import into Anki</summary>
        <ol className="steps">
          <li>Once: in Anki choose <strong>Tools → Manage Note Types → Add → Add: Basic</strong>, name it <strong>Script Studio</strong>, then under <strong>Fields</strong> rename and add fields so they read, in order: Card_ID, Language, Script, Exercise_Type, Front, Back, Native_Text, Pronunciation, Transliteration, English, Character_Family, Difficulty.</li>
          <li>Under <strong>Cards</strong>, set the front template to <code>{'{{Front}}'}</code> and the back template to <code>{'{{FrontSide}}<hr id=answer>{{Back}}'}</code>. A larger font for native script helps, e.g. add <code>.card {'{ font-size: 32px; }'}</code> to the styling.</li>
          <li><strong>File → Import</strong> the downloaded CSV. With headers on, Anki reads the separator, columns, tags and deck itself; pick the Script Studio note type and check that each column goes to the field of the same name (Tags goes to Tags).</li>
          <li>Card_ID stays the same for the same card, so re-importing an updated export updates notes instead of duplicating them (Anki matches on the first field).</li>
          <li>For a quick start without a new note type, import into <strong>Basic</strong> and map only Front and Back; set the other columns to “Nothing”.</li>
        </ol>
      </details>
    </section>
  );
}
