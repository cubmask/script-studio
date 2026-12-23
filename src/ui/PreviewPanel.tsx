import { useEffect, useMemo, useRef, useState } from 'react';
import type { DocumentModel } from '../engine/types';
import { pageToSvg } from '../engine/svg';
import { documentToPdf } from '../engine/pdf';
import { registry } from './service';
import { fileNameFrom } from './fileName';

interface Props {
  doc: (DocumentModel & { unitCount: number }) | null;
  status: { busy: boolean; error?: string };
  onReset: () => void;
}
const PT_TO_PX = 96 / 72;
const PT_TO_MM = 25.4 / 72;

export function PreviewPanel({ doc, status, onReset }: Props) {
  const [zoom, setZoom] = useState<number | 'fit'>('fit');
  const [current, setCurrent] = useState(0);
  const [fitScale, setFitScale] = useState(0.8);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string>();
  const scroller = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  // Long texts make hundreds of pages. Only the pages near the viewport are turned into SVG and put in the page;
  // the rest are empty boxes of the right size, so the browser stays responsive while you edit.
  const svgOf = useMemo(() => {
    const cache = new Map<number, string>();
    return (i: number) => {
      if (!doc) return '';
      let s = cache.get(i);
      if (s === undefined) { s = pageToSvg(doc.pages[i], registry, { label: `Worksheet page ${i + 1} of ${doc.pages.length}` }); cache.set(i, s); }
      return s;
    };
  }, [doc]);
  const pageW = doc?.pages[0]?.width ?? 595;
  const pageH = doc?.pages[0]?.height ?? 842;
  const scale = zoom === 'fit' ? fitScale : zoom;
  const pageHpx = pageH * PT_TO_PX * scale;
  const STRIDE_GAP = 16;
  const [visible, setVisible] = useState<[number, number]>([0, 2]);
  const measure = () => {
    const el = scroller.current; if (!el || !doc) return;
    const stride = pageHpx + STRIDE_GAP;
    const top = Math.max(0, el.scrollTop - 16);
    const first = Math.floor(top / stride), last = Math.floor((top + el.clientHeight) / stride);
    const n = doc.pages.length;
    setVisible((v) => {
      const next: [number, number] = [Math.max(0, first - 1), Math.min(n - 1, last + 1)];
      return v[0] === next[0] && v[1] === next[1] ? v : next;
    });
    setCurrent(Math.min(n - 1, Math.floor((el.scrollTop + el.clientHeight / 3) / stride)));
  };
  useEffect(measure, [doc, pageHpx]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { setFitScale(Math.max(0.2, (el.clientWidth - 32) / (pageW * PT_TO_PX))); measure(); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [pageW]);

  useEffect(() => { if (doc && current >= doc.pages.length) setCurrent(Math.max(0, doc.pages.length - 1)); }, [doc, current]);

  const goTo = (i: number) => {
    setCurrent(i);
    scroller.current?.querySelectorAll('.page')[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const onScroll = measure;

  const download = async () => {
    if (!doc) return;
    setExporting(true); setExportError(undefined);
    try {
      const bytes = await documentToPdf(doc, registry);
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url; a.download = `${fileNameFrom(doc.title)}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (e) { setExportError((e as Error).message); }
    finally { setExporting(false); }
  };

  const print = () => {
    if (!doc) return;
    const root = document.getElementById('print-root')!;
    const w = doc.pages[0].width * PT_TO_MM, h = doc.pages[0].height * PT_TO_MM;
    root.innerHTML = `<style>@page { size: ${w.toFixed(1)}mm ${h.toFixed(1)}mm; margin: 0 }</style>` +
      doc.pages.map((_, i) => svgOf(i)).map((s) => `<div class="print-page" style="width:${w}mm;height:${h}mm">${s}</div>`).join('');
    // Browsers offer the page title as the file name for "Save as PDF".
    const pageTitle = document.title;
    document.title = fileNameFrom(doc.title);
    const clear = () => { root.innerHTML = ''; document.title = pageTitle; window.removeEventListener('afterprint', clear); };
    window.addEventListener('afterprint', clear);
    window.print();
  };

  const fullscreen = () => {
    const el = wrap.current; if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen(); else void el.requestFullscreen?.();
  };

  const n = doc?.pages.length ?? 0;
  return (
    <div className="preview" ref={wrap}>
      <div className="toolbar" role="toolbar" aria-label="Preview controls">
        <div className="group">
          <button onClick={() => goTo(Math.max(0, current - 1))} disabled={current <= 0} aria-label="Previous page">‹</button>
          <span className="pageno" aria-live="polite">{n ? `${current + 1} / ${n}` : '–'}</span>
          <button onClick={() => goTo(Math.min(n - 1, current + 1))} disabled={current >= n - 1} aria-label="Next page">›</button>
        </div>
        <div className="group">
          <button onClick={() => setZoom(Math.max(0.25, scale - 0.15))} aria-label="Zoom out">−</button>
          <button className="zoomval" onClick={() => setZoom('fit')} title="Fit width">{zoom === 'fit' ? 'Fit' : `${Math.round(scale * 100)}%`}</button>
          <button onClick={() => setZoom(Math.min(4, scale + 0.15))} aria-label="Zoom in">+</button>
          <button onClick={fullscreen} aria-label="Full screen" title="Full screen">⛶</button>
        </div>
        <div className="group actions">
          <button onClick={onReset} title="Reset settings for this language">Reset</button>
          <button onClick={print} disabled={!doc}>Print</button>
          <button className="primary" onClick={download} disabled={!doc || exporting}>{exporting ? 'Building…' : 'Download PDF'}</button>
        </div>
      </div>
      {(status.error || exportError || (doc && doc.warnings.length > 0)) && (
        <div className="notices" role="status">
          {status.error && <p className="error">Could not build the worksheet: {status.error}</p>}
          {exportError && <p className="error">PDF export failed: {exportError}</p>}
          {doc?.warnings.map((w) => <p key={w} className="warn">{w}</p>)}
        </div>
      )}
      <div className={`pages ${status.busy ? 'busy' : ''}`} ref={scroller} onScroll={onScroll} aria-busy={status.busy}>
        {!doc && <p className="loading">Loading fonts and building the worksheet…</p>}
        {doc?.pages.map((_, i) => (i >= visible[0] && i <= visible[1]
          ? <div key={i} className="page" style={{ width: pageW * PT_TO_PX * scale, height: pageHpx }} dangerouslySetInnerHTML={{ __html: svgOf(i) }} />
          : <div key={i} className="page placeholder" style={{ width: pageW * PT_TO_PX * scale, height: pageHpx }} aria-hidden="true" />))}
      </div>
    </div>
  );
}
