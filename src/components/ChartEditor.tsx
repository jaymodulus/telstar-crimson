import { useMemo, useState } from 'react';
import type { ChartInput, Place } from '../astro/types';
import { useApp, newId } from '../state/store';
import { PlaceSearch } from './PlaceSearch';
import { resolveTime, fmtOffset, zoneForCoords } from '../astro/time';

const blank = (): ChartInput => ({
  id: newId(), name: '', kind: 'natal', date: '', time: '12:00',
  place: null as unknown as Place, tzMode: 'auto',
});

export function ChartEditor() {
  const editing = useApp((s) => s.editing);
  const setEditing = useApp((s) => s.setEditing);
  const upsert = useApp((s) => s.upsertChart);
  const del = useApp((s) => s.deleteChart);
  const [c, setC] = useState<ChartInput>(() => (editing === 'new' || !editing ? blank() : { ...editing }));
  const [manualCoords, setManualCoords] = useState(false);
  const isNew = editing === 'new';

  const resolved = useMemo(() => {
    if (!c.place || !c.date || !c.time) return null;
    try { return resolveTime(c); } catch { return null; }
  }, [c]);

  const valid = c.name.trim() && /^\d{4}-\d{2}-\d{2}$/.test(c.date) && /^\d{1,2}:\d{2}(:\d{2})?$/.test(c.time) && c.place;
  const set = (p: Partial<ChartInput>) => setC((x) => ({ ...x, ...p }));


  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
      <form className="modal framed" onSubmit={(e) => { e.preventDefault(); if (valid) { upsert({ ...c, name: c.name.trim() }); setEditing(null); } }}>
        <div className="modal-head">
          <span className="eyebrow">{isNew ? 'New chart' : 'Edit chart'}</span>
          <button type="button" className="icon-btn" onClick={() => setEditing(null)} aria-label="Close">×</button>
        </div>

        <label className="field">
          <span>Name</span>
          <input autoFocus className="name-input" value={c.name} onChange={(e) => set({ name: e.target.value })} placeholder="Who or what" />
        </label>

        <div className="seg">
          {(['natal', 'event'] as const).map((k) => (
            <button type="button" key={k} className={c.kind === k ? 'on' : ''} onClick={() => set({ kind: k })}>{k === 'natal' ? 'Birth chart' : 'Event'}</button>
          ))}
        </div>

        <div className="row2">
          <label className="field">
            <span>Date</span>
            <input type="date" value={c.date} min="1800-01-01" max="2399-12-31" onChange={(e) => set({ date: e.target.value })} />
          </label>
          <label className="field">
            <span>Local time</span>
            <input type="time" step={1} value={c.time} onChange={(e) => set({ time: e.target.value })} />
          </label>
        </div>

        <div className="field">
          <span>Place</span>
          {!manualCoords ? (
            <PlaceSearch value={c.place} onPick={(p) => set({ place: p })} />
          ) : (
            <ManualPlace value={c.place} onChange={(p) => set({ place: p })} />
          )}
          <button type="button" className="link-btn" onClick={() => setManualCoords((m) => !m)}>
            {manualCoords ? 'Search cities instead' : 'Enter coordinates by hand'}
          </button>
        </div>

        <div className="field">
          <span>Time zone</span>
          <div className="seg small">
            <button type="button" className={c.tzMode === 'auto' ? 'on' : ''} onClick={() => set({ tzMode: 'auto' })}>From place &amp; date</button>
            <button type="button" className={c.tzMode === 'manual' ? 'on' : ''} onClick={() => set({ tzMode: 'manual', offsetMinutes: resolved?.offsetMinutes ?? 0 })}>Manual offset</button>
          </div>
          {c.tzMode === 'manual' && (
            <OffsetInput minutes={c.offsetMinutes ?? 0} onChange={(m) => set({ offsetMinutes: m })} />
          )}
          {resolved && (
            <div className="tz-readout">
              <span className="mono">{resolved.zoneAbbr} · {fmtOffset(resolved.offsetMinutes)}</span>
              <span className="mono dim">= {resolved.utc.toFormat("yyyy-LL-dd HH:mm:ss")} UT</span>
              {resolved.warnings.map((w) => <p key={w} className="warn">{w}</p>)}
              {resolved.notes.map((w) => <p key={w} className="note">{w}</p>)}
              <p className="dim small">East of Greenwich is +. (Astro Gold writes it the other way round: its "EST +5:00" is UTC−05:00 here.)</p>
            </div>
          )}
        </div>

        <label className="field">
          <span>Notes</span>
          <textarea rows={2} value={c.notes ?? ''} onChange={(e) => set({ notes: e.target.value })} placeholder="Source of birth time, etc." />
        </label>

        <div className="modal-foot">
          {!isNew && (
            <button type="button" className="btn ghost danger" onClick={() => { if (confirm(`Delete "${c.name}"?`)) { del(c.id); setEditing(null); } }}>Delete</button>
          )}
          <span className="grow" />
          <button type="button" className="btn ghost" onClick={() => setEditing(null)}>Cancel</button>
          <button type="submit" className="btn primary" disabled={!valid}>{isNew ? 'Cast chart' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}

function ManualPlace({ value, onChange }: { value: Place | null; onChange: (p: Place) => void }) {
  const [name, setName] = useState(value?.name ?? '');
  const [lat, setLat] = useState(value ? String(value.lat) : '');
  const [lon, setLon] = useState(value ? String(value.lon) : '');
  const commit = (n = name, la = lat, lo = lon) => {
    const a = parseFloat(la), b = parseFloat(lo);
    if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180) {
      onChange({ name: n || `${a.toFixed(3)}, ${b.toFixed(3)}`, lat: a, lon: b, zone: zoneForCoords(a, b) });
    }
  };
  return (
    <div className="manual-place">
      <input placeholder="Label" value={name} onChange={(e) => { setName(e.target.value); commit(e.target.value); }} />
      <div className="row2 tight">
        <input placeholder="Latitude (N +)" value={lat} onChange={(e) => { setLat(e.target.value); commit(name, e.target.value); }} />
        <input placeholder="Longitude (E +)" value={lon} onChange={(e) => { setLon(e.target.value); commit(name, lat, e.target.value); }} />
      </div>
      {value && <span className="mono dim small">zone: {value.zone}</span>}
    </div>
  );
}

function OffsetInput({ minutes, onChange }: { minutes: number; onChange: (m: number) => void }) {
  const fmt = (m: number) => `${m < 0 ? '-' : '+'}${String(Math.floor(Math.abs(m) / 60)).padStart(2, '0')}:${String(Math.abs(m) % 60).padStart(2, '0')}`;
  const [text, setText] = useState(fmt(minutes));
  const parse = (t: string) => {
    const m = t.trim().match(/^([+-−])?\s*(\d{1,2})(?::?(\d{2}))?$/);
    if (!m) return null;
    const sign = m[1] === '-' || m[1] === '−' ? -1 : 1;
    const v = sign * (Number(m[2]) * 60 + Number(m[3] ?? 0));
    return Math.abs(v) <= 14 * 60 ? v : null;
  };
  const ok = parse(text) !== null;
  return (
    <label className="field inline">
      <span>UTC offset (east +)</span>
      <input className={ok ? 'mono' : 'mono invalid'} value={text} placeholder="-05:00"
        onChange={(e) => { setText(e.target.value); const v = parse(e.target.value); if (v !== null) onChange(v); }} />
    </label>
  );
}
