import { useEffect, useState } from 'react';
import { STROKE_SOURCE, type StrokeData } from '../../engine/strokes';
import { ghostOf } from '../../engine/ghost';
import { registry } from '../service';

/** Animated stroke order (a bundled dataset or an authored guide): strokes appear one by one, numbered, with the start point marked. */
export function StrokeDemo({ data }: { data: StrokeData }) {
  const ghost = ghostOf(registry, data);
  const [step, setStep] = useState(data.paths.length);
  const [playing, setPlaying] = useState(false);
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => { setStep(data.paths.length); setPlaying(false); }, [data]);
  useEffect(() => {
    if (!playing) return;
    if (step >= data.paths.length) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => s + 1), reduce ? 900 : 750);
    return () => clearTimeout(t);
  }, [playing, step, data, reduce]);
  const cur = step - 1;
  return (
    <figure className="stroke-demo">
      <svg viewBox="0 0 109 109" role="img" aria-label={`Stroke order of ${data.char}: ${data.paths.length} strokes`}>
        <rect x="0.5" y="0.5" width="108" height="108" fill="#fff" stroke="#b7cfe2" />
        <path d="M54.5 0V109M0 54.5H109" stroke="#d6e3ee" strokeDasharray="2 2" />
        {ghost && ghost.glyphs.map((g, i) => (
          <path key={`h${i}`} d={registry.glyphPath(ghost.fontKey, g.gid)} fill="#eef1f4" transform={`translate(${g.x} ${g.y}) scale(${ghost.scale} ${-ghost.scale})`} />
        ))}
        {data.paths.map((d, i) => <path key={`g${i}`} d={d} fill="none" stroke="#e3e8ee" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />)}
        {data.paths.slice(0, step).map((d, i) => (
          <path key={`s${i}-${i === cur && playing ? step : 'x'}`} d={d} pathLength={1} fill="none" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"
            stroke={i === cur ? '#b4381c' : '#2a3440'} className={i === cur && playing && !reduce ? 'draw' : undefined} />
        ))}
        {cur >= 0 && <circle cx={data.ends[cur].start[0]} cy={data.ends[cur].start[1]} r={2.4} fill="#b4381c" />}
        {data.numbers.slice(0, step).map(([x, y], i) => <text key={`n${i}`} x={x} y={y} fontSize={7} fill={i === cur ? '#b4381c' : '#7a8794'}>{i + 1}</text>)}
      </svg>
      <figcaption>
        <div className="row-buttons">
          <button onClick={() => { setStep(0); setPlaying(true); }}>{playing ? 'Restart' : 'Play'}</button>
          <button aria-label="Previous stroke" disabled={step <= 0} onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>‹</button>
          <button aria-label="Next stroke" disabled={step >= data.paths.length} onClick={() => { setPlaying(false); setStep((s) => Math.min(data.paths.length, s + 1)); }}>›</button>
          <span className="count">Stroke {Math.max(0, step)} of {data.paths.length}</span>
        </div>
        <small className="hint">{data.source === 'guide' ? 'Writing guide authored for Script Studio.' : `Source: ${STROKE_SOURCE[data.source]}.`}</small>
      </figcaption>
    </figure>
  );
}
