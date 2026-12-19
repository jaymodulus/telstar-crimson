import { useRef } from 'react';
import { DateTime } from 'luxon';
import { useApp, type RingSource } from '../state/store';
import { RING_COLORS } from './Wheel';
import type { ChartInput } from '../astro/types';

const RING_NAMES = ['Inner', 'Middle', 'Outer'];

export function Sidebar() {
  const { charts, rings, setRing, setEditing, importCharts } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  const exportCharts = () => {
    const blob = new Blob([JSON.stringify({ app: 'telstar-crimson', version: 1, charts }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `telstar-crimson-charts-${DateTime.now().toFormat('yyyyLLdd')}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const onImport = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      const list: ChartInput[] = Array.isArray(data) ? data : data.charts;
      const n = importCharts(list ?? []);
      alert(`Imported ${n} chart${n === 1 ? '' : 's'}.`);
    } catch { alert('That file is not a chart export.'); }
  };

  return (
    <aside className="sidebar">
      <section>
        <div className="section-head"><span className="eyebrow">Wheel</span><span className="rule" /></div>
        <div className="ring-slots">
          {[0, 1, 2].map((i) => (
            <label key={i} className="ring-slot">
              <span className="swatch" style={{ background: RING_COLORS[i] }} />
              <span className="ring-name">{RING_NAMES[i]}</span>
              <select value={rings[i] ?? ''} onChange={(e) => setRing(i as 0 | 1 | 2, (e.target.value || null) as RingSource)}>
                {i > 0 && <option value="">—</option>}
                <option value="transits">Transits</option>
                {charts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          ))}
        </div>
      </section>

      <section className="grow-section">
        <div className="section-head">
          <span className="eyebrow">Charts</span><span className="rule" />
          <span className="eyebrow dim">{String(charts.length).padStart(2, '0')}</span>
        </div>
        {charts.length === 0 && (
          <p className="empty">No charts yet. Cast one: a birth date, time and place is all it takes. Charts stay in this browser only.</p>
        )}
        <ul className="chart-list">
          {charts.map((c, idx) => {
            const ringIdx = rings.indexOf(c.id);
            return (
              <li key={c.id} className={'chart-card' + (ringIdx >= 0 ? ' active' : '')}>
                <button className="chart-main" onClick={() => setRing(0, c.id)} title="Put in the inner ring">
                  <span className="idx mono">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="chart-name">{c.name}</span>
                  <span className="chart-meta">{DateTime.fromISO(c.date).toFormat('d LLL yyyy')} · {c.time.slice(0, 5)}</span>
                  <span className="chart-meta dim">{c.place.name}</span>
                </button>
                <div className="chart-actions">
                  {ringIdx >= 0 && <span className="swatch sm" style={{ background: RING_COLORS[ringIdx] }} title={`${RING_NAMES[ringIdx]} ring`} />}
                  <button className="mini" onClick={() => setRing(rings[1] && rings[1] !== c.id && rings[0] !== c.id ? 2 : 1, c.id)} title="Add as an outer ring">+ring</button>
                  <button className="mini" onClick={() => setEditing(c)} title="Edit">edit</button>
                </div>
              </li>
            );
          })}
        </ul>
        <button className="btn primary wide" onClick={() => setEditing('new')}>New chart</button>
      </section>

      <section className="data-tools">
        <button className="link-btn" onClick={exportCharts} disabled={!charts.length}>Export charts</button>
        <span className="dim">·</span>
        <button className="link-btn" onClick={() => fileRef.current?.click()}>Import</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ''; }} />
      </section>
    </aside>
  );
}
