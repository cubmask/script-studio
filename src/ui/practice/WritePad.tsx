import { useEffect, useMemo, useRef, useState } from 'react';
import type { LanguageAdapter } from '../../languages';
import type { ContentUnit } from '../../engine/types';
import type { StrokeData } from '../../engine/strokes';
import { checkStrokes, VERDICT_TEXT, type Pt } from '../../practice/strokeCheck';
import { graphemes } from '../../engine/text';
import { downloadDataUrl } from './download';

interface Stroke { pts: { x: number; y: number; w: number }[]; erase: boolean }
interface Props { item: ContentUnit; adapter: LanguageAdapter; fontFamily: string; strokeData: StrokeData | null; cellScript: boolean }

/** Freehand writing over guides and an optional model. Mouse, touch and stylus via Pointer Events (pressure-aware for pens). */
export function WritePad({ item, adapter, fontFamily, strokeData, cellScript }: Props) {
  const cells = graphemes(item.text, adapter.locale).filter((g) => /\S/.test(g));
  const n = cells.length;
  const aspect = cellScript ? Math.min(4, Math.max(1, n)) : Math.min(4, Math.max(2, n / 2.5));
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(480);
  const height = Math.round(Math.min(width / aspect, 360));
  const w = Math.round(Math.min(width, height * aspect));
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const drawing = useRef<Stroke | null>(null);
  const penSeen = useRef(false);
  const [eraser, setEraser] = useState(false);
  const [modelOpacity, setModelOpacity] = useState(0.25);
  const [showModel, setShowModel] = useState(true);
  const [check, setCheck] = useState(!!strokeData);
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => { setStrokes([]); setSaved([]); }, [item.text]);
  useEffect(() => { setCheck(!!strokeData); }, [strokeData]);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(240, Math.min(720, el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Redraw ink whenever strokes or size change.
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = w * dpr; c.height = height * dpr;
    const ctx = c.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, height);
    for (const s of [...strokes, ...(drawing.current ? [drawing.current] : [])]) paint(ctx, s);
  }, [strokes, w, height]);

  const paint = (ctx: CanvasRenderingContext2D, s: Stroke) => {
    ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = '#14202c'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 1; i < s.pts.length; i++) {
      const a = s.pts[i - 1], b = s.pts[i];
      ctx.lineWidth = s.erase ? 22 : b.w;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    if (s.pts.length === 1) { const p = s.pts[0]; ctx.beginPath(); ctx.arc(p.x, p.y, p.w / 2, 0, Math.PI * 2); ctx.fillStyle = '#14202c'; ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
  };
  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    const base = Math.max(3, w / 90);
    const press = e.pointerType === 'pen' ? 0.45 + (e.pressure || 0.5) * 1.1 : 1;
    return { x: ((e.clientX - r.left) * w) / r.width, y: ((e.clientY - r.top) * height) / r.height, w: base * press };
  };
  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'pen') penSeen.current = true;
    else if (e.pointerType === 'touch' && penSeen.current) return; // palm rejection once a stylus is in use
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = { pts: [pos(e)], erase: eraser || e.button === 5 };
    const ctx = canvas.current!.getContext('2d')!;
    paint(ctx, drawing.current);
  };
  const move = (e: React.PointerEvent) => {
    const d = drawing.current; if (!d) return;
    const events = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? [e.nativeEvent];
    const ctx = canvas.current!.getContext('2d')!;
    for (const ev of events) {
      const p = pos({ ...e, clientX: ev.clientX, clientY: ev.clientY, pressure: ev.pressure } as React.PointerEvent);
      d.pts.push(p);
      paint(ctx, { pts: d.pts.slice(-2), erase: d.erase });
    }
  };
  const up = () => {
    const d = drawing.current; drawing.current = null;
    if (d) setStrokes((s) => [...s, d]);
  };

  // Stroke check in the stroke data's 109 box (KanjiVG or an authored guide) (only for single characters with verified data on a square pad).
  const verdicts = useMemo(() => {
    if (!strokeData || !check || n !== 1) return null;
    const user: Pt[][] = strokes.filter((s) => !s.erase).map((s) => s.pts.map((p) => [(p.x / w) * 109, (p.y / height) * 109] as Pt));
    return user.length ? checkStrokes(strokeData, user) : null;
  }, [strokes, strokeData, check, n, w, height]);

  const save = () => {
    const out = document.createElement('canvas');
    const dpr = 2;
    out.width = w * dpr; out.height = height * dpr;
    const ctx = out.getContext('2d')!;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas.current!, 0, 0, out.width, out.height);
    const url = out.toDataURL('image/png');
    setSaved((s) => [url, ...s].slice(0, 6));
    return url;
  };

  const fontSize = cellScript ? Math.min(height, w / Math.max(1, n)) * 0.78 : height * 0.5;
  if (adapter.direction === 'rtl') cells.reverse();
  return (
    <div className="writepad" ref={wrap}>
      <div className="pad" style={{ width: w, height }}>
        <svg className="pad-guides" viewBox={`0 0 ${w} ${height}`} aria-hidden="true">
          {cellScript
            ? Array.from({ length: Math.max(1, n) }, (_, i) => { const c = w / Math.max(1, n); return (
              <g key={i}><rect x={i * c + 0.5} y={0.5} width={c - 1} height={height - 1} fill="none" stroke="#7fa6c4" />
                <path d={`M${i * c + c / 2} 0V${height}M${i * c} ${height / 2}H${(i + 1) * c}`} stroke="#b7cfe2" strokeDasharray="4 4" /></g>); })
            : <g stroke="#b7cfe2">{[0.3, 0.5, 0.7].map((f) => <line key={f} x1={0} x2={w} y1={height * f} y2={height * f} strokeDasharray={f === 0.5 ? '4 4' : undefined} />)}
              <line x1={0} x2={w} y1={height * 0.7} y2={height * 0.7} stroke="#5d87a8" /></g>}
          {showModel && modelOpacity > 0 && (cellScript
            ? <g fill="#000" opacity={modelOpacity} style={{ fontFamily }}>
              {cells.map((g, i) => { const c = w / Math.max(1, n); return <text key={i} x={i * c + c / 2} y={height / 2} textAnchor="middle" dominantBaseline="central" fontSize={fontSize}>{g}</text>; })}
            </g>
            : <text x={w / 2} y={height / 2} textAnchor="middle" dominantBaseline="central" direction={adapter.direction} fontSize={fontSize}
              style={{ fontFamily }} fill="#000" opacity={modelOpacity}>{item.text}</text>
          )}
        </svg>
        <canvas ref={canvas} style={{ width: w, height }} className={eraser ? 'erasing' : ''} aria-label={`Writing area for ${item.text}`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      </div>
      <div className="row-buttons">
        <button aria-pressed={!eraser} className={!eraser ? 'primary-soft' : ''} onClick={() => setEraser(false)}>Pen</button>
        <button aria-pressed={eraser} className={eraser ? 'primary-soft' : ''} onClick={() => setEraser(true)}>Eraser</button>
        <button disabled={!strokes.length} onClick={() => setStrokes((s) => s.slice(0, -1))}>Undo</button>
        <button disabled={!strokes.length} onClick={() => setStrokes([])}>Clear</button>
        <button onClick={() => setShowModel((v) => !v)}>{showModel ? 'Hide model' : 'Reveal model'}</button>
        <label className="inline-slider">Model <input type="range" min={0} max={0.8} step={0.05} value={modelOpacity} onChange={(e) => setModelOpacity(Number(e.target.value))} aria-label="Model opacity" /></label>
        <button disabled={!strokes.length} onClick={() => save()}>Save attempt</button>
        <button disabled={!strokes.length} onClick={() => downloadDataUrl(save(), `handwriting-${item.text}.png`)}>Download PNG</button>
      </div>
      {strokeData && n === 1 && (
        <div className="stroke-check">
          <label className="toggle"><input type="checkbox" checked={check} onChange={(e) => setCheck(e.target.checked)} /><span>Check stroke order and direction (compares where each stroke starts and ends with the stroke-order guide; it does not recognise handwriting)</span></label>
          {verdicts && (
            <ul aria-live="polite">
              {verdicts.map((v) => <li key={v.index} className={v.ok ? 'ok' : 'bad'}>{v.issue === 'missing' ? `${strokeData.paths.length - v.index} ${strokeData.paths.length - v.index === 1 ? 'stroke' : 'strokes'} still to write` : `Stroke ${v.index + 1}: ${v.ok ? 'order and direction match' : VERDICT_TEXT[v.issue!]}${v.issue === 'order' ? ` (it matches stroke ${v.expected! + 1}${v.reversed ? ', drawn the opposite way' : ''})` : ''}`}</li>)}
            </ul>
          )}
        </div>
      )}
      {saved.length > 0 && (
        <div className="compare" aria-label="Your saved attempts next to the model">
          <figure><div className="model-tile" style={{ fontFamily }} dir={adapter.direction}>{item.text}</div><figcaption>Model</figcaption></figure>
          {saved.map((u, i) => <figure key={u}><img src={u} alt={`Attempt ${saved.length - i}`} /><figcaption>Attempt {saved.length - i}</figcaption></figure>)}
        </div>
      )}
    </div>
  );
}
