import { useMemo, useState } from 'react';
import type { ContentUnit } from '../../engine/types';
import type { LanguageAdapter } from '../../languages';
import { buildQuiz, QUIZ_KINDS, type QuizKind } from '../../practice/quiz';
import type { SpeechState } from '../useSpeech';

export function Quiz({ items, adapter, fontFamily, speech }: { items: ContentUnit[]; adapter: LanguageAdapter; fontFamily: string; speech: SpeechState }) {
  const counts = useMemo(() => Object.fromEntries(QUIZ_KINDS.map((k) => [k.id, buildQuiz(items, k.id, 1).length])) as Record<QuizKind, number>, [items]);
  const first = QUIZ_KINDS.find((k) => counts[k.id] > 0)?.id ?? 'native-to-meaning';
  const [kind, setKind] = useState<QuizKind>(first);
  const [seed, setSeed] = useState(() => Date.now());
  const qs = useMemo(() => buildQuiz(items, kind, seed), [items, kind, seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const restart = (k = kind) => { setKind(k); setSeed(Date.now()); setI(0); setPicked(null); setScore(0); };
  const q = qs[i];
  const native = (t: string, big = false) => <span className={big ? 'quiz-native' : 'quiz-option-native'} style={{ fontFamily }} dir={adapter.direction} lang={adapter.locale}>{t}</span>;

  return (
    <div className="quiz">
      <div className="field"><label htmlFor="quiz-kind">Question type</label>
        <select id="quiz-kind" value={kind} onChange={(e) => restart(e.target.value as QuizKind)}>
          {QUIZ_KINDS.map((k) => <option key={k.id} value={k.id} disabled={!counts[k.id]}>{k.label} ({counts[k.id]})</option>)}
        </select>
        <small className="hint">Built only from your items’ own readings and meanings. Items without the needed field are left out.</small>
      </div>
      {!qs.length && <p className="notice warn">Add readings or meanings to at least two items (“text | reading | meaning”) to make questions.</p>}
      {q && (
        <div className="quiz-card" aria-live="polite">
          <div className="quiz-head"><span className="count">Question {i + 1} of {qs.length} · score {score}</span>
            {speech.canSpeak && q.promptIsNative && <button onClick={() => void speech.say(q.item.text)} aria-label="Play the word">▶ Listen</button>}
          </div>
          <div className="quiz-prompt">{q.promptIsNative ? native(q.prompt, true) : <span className="quiz-text">{q.prompt}</span>}</div>
          <div className="quiz-options">
            {q.options.map((o) => {
              const state = picked ? (o === q.answer ? 'right' : o === picked ? 'wrong' : '') : '';
              return <button key={o} className={state} disabled={!!picked} onClick={() => { setPicked(o); if (o === q.answer) setScore((s) => s + 1); }}>
                {q.promptIsNative ? o : native(o)}
              </button>;
            })}
          </div>
          {picked && (
            <div className="row-buttons">
              <span role="status">{picked === q.answer ? 'Correct.' : 'Not quite: the answer is highlighted.'}</span>
              {i + 1 < qs.length ? <button className="primary" onClick={() => { setI(i + 1); setPicked(null); }}>Next</button>
                : <><span>Finished: {score} of {qs.length}.</span><button className="primary" onClick={() => restart()}>Again</button></>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
