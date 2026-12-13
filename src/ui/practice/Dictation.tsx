import { useRef, useState } from 'react';
import type { ContentUnit } from '../../engine/types';
import type { LanguageAdapter } from '../../languages';
import type { SpeechState } from '../useSpeech';

/** Reads the items aloud in order, with a pause to write each one. The text stays hidden until revealed. */
export function Dictation({ items, adapter, fontFamily, speech }: { items: ContentUnit[]; adapter: LanguageAdapter; fontFamily: string; speech: SpeechState }) {
  const [rate, setRate] = useState(0.8);
  const [repeat, setRepeat] = useState(2);
  const [pause, setPause] = useState(6);
  const [current, setCurrent] = useState(-1);
  const [reveal, setReveal] = useState(false);
  const run = useRef(0);
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const play = async (from = 0) => {
    const id = ++run.current;
    for (let i = from; i < items.length; i++) {
      if (run.current !== id) return;
      setCurrent(i);
      for (let r = 0; r < repeat; r++) {
        if (run.current !== id) return;
        await speech.say(items[i].text, rate);
        await sleep(1200);
      }
      await sleep(pause * 1000);
    }
    if (run.current === id) setCurrent(-1);
  };
  const stop = () => { run.current++; speech.stop(); setCurrent(-1); };

  return (
    <div className="dictation">
      <p className="hint">Write each item as you hear it (on paper, or print a Dictation worksheet from the Activity setting). Numbers match the worksheet.</p>
      <div className="grid3">
        <label className="field">Speed<input type="range" min={0.5} max={1.2} step={0.05} value={rate} onChange={(e) => setRate(Number(e.target.value))} /></label>
        <label className="field">Repeat each<select value={repeat} onChange={(e) => setRepeat(Number(e.target.value))}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n}×</option>)}</select></label>
        <label className="field">Pause to write<select value={pause} onChange={(e) => setPause(Number(e.target.value))}>{[3, 6, 10, 15].map((n) => <option key={n} value={n}>{n} s</option>)}</select></label>
      </div>
      <div className="row-buttons">
        <button className="primary" disabled={!speech.canSpeak || !items.length} onClick={() => void play(Math.max(0, current))}>{current >= 0 ? 'Restart from current' : 'Start dictation'}</button>
        <button disabled={current < 0} onClick={stop}>Stop</button>
        <label className="toggle"><input type="checkbox" checked={reveal} onChange={(e) => setReveal(e.target.checked)} /><span>Show the answers</span></label>
      </div>
      <ol className="dictation-list">
        {items.map((u, i) => (
          <li key={i} className={i === current ? 'now' : ''}>
            {reveal ? <span style={{ fontFamily }} dir={adapter.direction}>{u.text}</span> : <span className="hidden-answer">{i === current ? 'Listening…' : '·····'}</span>}
            {speech.canSpeak && <button className="link" aria-label={`Play item ${i + 1}`} onClick={() => void speech.say(u.text, rate)}>▶</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
