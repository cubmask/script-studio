import { useEffect, useMemo, useState } from 'react';
import type { WorksheetConfig } from '../../engine/types';
import { isCellGuide } from '../../engine/types';
import type { LanguageAdapter } from '../../languages';
import { buildUnits } from '../../engine/content';
import { resolveGuide } from '../../engine/layout';
import { graphemes } from '../../engine/text';
import { Modal } from '../Modal';
import { registry, strokesFor } from '../service';
import { useSpeech } from '../useSpeech';
import { AudioStatus } from './AudioStatus';
import { WritePad } from './WritePad';
import { StrokeDemo } from './StrokeDemo';
import { Quiz } from './Quiz';
import { Dictation } from './Dictation';
import type { StrokeData } from '../../engine/strokes';

type Tab = 'write' | 'quiz' | 'listen';

export function PracticeDialog({ cfg, adapter, text, fontFamily, onClose }: { cfg: WorksheetConfig; adapter: LanguageAdapter; text: string; fontFamily: string; onClose: () => void }) {
  const items = useMemo(() => buildUnits(text, cfg.mode, adapter, { ...cfg, marks: cfg.marks === 'progressive' ? 'show' : cfg.marks }), [text, cfg, adapter]);
  const [tab, setTab] = useState<Tab>('write');
  const [idx, setIdx] = useState(0);
  const item = items[Math.min(idx, items.length - 1)];
  const speech = useSpeech(adapter.locale);
  const cellScript = isCellGuide(resolveGuide({ ...cfg, mode: 'character' }, adapter));
  const strokes = strokesFor(adapter);
  const strokeOK = adapter.capabilities.strokeOrder.supported;
  const [strokeData, setStrokeData] = useState<StrokeData[]>([]);
  useEffect(() => {
    let live = true;
    if (!strokeOK || !item) { setStrokeData([]); return; }
    void Promise.all([strokes.ensure(item.text), ...strokes.ghostFonts(item.text).map((f) => registry.load(f).catch(() => f))]).then(() => {
      if (!live) return;
      setStrokeData(graphemes(item.text, adapter.locale).map((g) => strokes.get(g)).filter((d): d is StrokeData => !!d));
    });
    return () => { live = false; };
  }, [item, strokeOK, strokes, adapter.locale]);
  const single = item && graphemes(item.text, adapter.locale).length === 1 ? strokeData[0] ?? null : null;

  return (
    <Modal title={`Practise ${adapter.name} on screen`} onClose={onClose} wide>
      <div className="segmented" role="tablist" aria-label="Practice">
        {([['write', 'Write'], ['quiz', 'Recognise and recall'], ['listen', 'Listen and write']] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {!items.length && <p className="notice warn">Add some text in the Content panel first.</p>}
      <AudioStatus speech={speech} language={adapter.name} />

      {tab === 'write' && item && (
        <div className="practice-write">
          <div className="row-buttons item-nav">
            <button aria-label="Previous item" disabled={idx <= 0} onClick={() => setIdx(idx - 1)}>‹</button>
            <select aria-label="Item to practise" value={Math.min(idx, items.length - 1)} onChange={(e) => setIdx(Number(e.target.value))} style={{ fontFamily }}>
              {items.map((u, i) => <option key={i} value={i}>{i + 1}. {u.text}</option>)}
            </select>
            <button aria-label="Next item" disabled={idx >= items.length - 1} onClick={() => setIdx(idx + 1)}>›</button>
            {speech.canSpeak && <button onClick={() => void speech.say(item.text)}>▶ Listen</button>}
            {(item.reading || item.translit || item.meaning) && <span className="hint">{[item.reading, item.translit, item.meaning].filter(Boolean).join(' · ')}</span>}
          </div>
          <div className="practice-grid">
            <WritePad item={item} adapter={adapter} fontFamily={fontFamily} strokeData={single} cellScript={cellScript} />
            <aside className="stroke-side">
              {strokeOK && strokeData.length > 0 && strokeData.map((d) => <StrokeDemo key={d.char} data={d} />)}
              {strokeOK && !strokeData.length && <p className="hint">{adapter.strokeSet ? `${adapter.strokeSet.name} has no stroke data for this item` : 'There is no writing guide for this item yet'}, so no stroke order is shown.</p>}
              {!strokeOK && <p className="hint">{adapter.capabilities.strokeOrder.note}</p>}
            </aside>
          </div>
        </div>
      )}
      {tab === 'quiz' && <Quiz items={items} adapter={adapter} fontFamily={fontFamily} speech={speech} />}
      {tab === 'listen' && <Dictation items={items} adapter={adapter} fontFamily={fontFamily} speech={speech} />}
    </Modal>
  );
}
