import { useMemo, useState } from 'react';
import type { LanguageAdapter } from '../languages';
import { CATEGORY_ORDER, type LibrarySet } from '../library';

export function LibraryPicker({ adapter, onLoad }: { adapter: LanguageAdapter; onLoad: (set: LibrarySet, append: boolean) => void }) {
  const [id, setId] = useState('');
  const sets = adapter.library;
  const current = sets.find((s) => s.id === id) ?? sets[0];
  const grouped = useMemo(() => CATEGORY_ORDER.map((c) => [c, sets.filter((s) => s.category === c)] as const).filter(([, l]) => l.length), [sets]);
  if (!sets.length) return null;
  const count = current.lines.split('\n').filter((l) => l.trim()).length;
  return (
    <div className="library">
      <label htmlFor="library" className="panel-title">Learning library</label>
      <select id="library" value={current.id} onChange={(e) => setId(e.target.value)}>
        {grouped.map(([cat, list]) => (
          <optgroup key={cat} label={cat}>
            {list.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </optgroup>
        ))}
      </select>
      <div className="row-buttons">
        <button className="primary-soft" onClick={() => onLoad(current, false)}>Use this set</button>
        <button onClick={() => onLoad(current, true)}>Add to my text</button>
        <span className="count">{count} line{count === 1 ? '' : 's'} · {current.mode} mode</span>
      </div>
      <small className="hint">Source: {current.source}.</small>
    </div>
  );
}
