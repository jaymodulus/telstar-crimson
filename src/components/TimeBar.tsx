import { useEffect, useRef, useState } from 'react';
import { DateTime } from 'luxon';
import { useApp, type StepUnit } from '../state/store';
import { useTransitMoment } from '../state/hooks';
import { PlaceSearch } from './PlaceSearch';

const UNITS: StepUnit[] = ['minute', 'hour', 'day', 'week', 'month', 'year'];

export function TimeBar() {
  const transit = useApp((s) => s.transit);
  const setTransit = useApp((s) => s.setTransit);
  const setHome = useApp((s) => s.setHome);
  const step = useApp((s) => s.step);
  const setStep = useApp((s) => s.setStep);
  const moment = useTransitMoment();
  const [playing, setPlaying] = useState(false);
  const [placeOpen, setPlaceOpen] = useState(false);
  const momentRef = useRef(moment);
  momentRef.current = moment;

  const go = (dir: number) => {
    const m = momentRef.current.plus({ [step + 's']: dir });
    setTransit({ live: false, utcISO: m.toUTC().toISO()! });
  };

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => go(1), 140);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step]);

  const local = moment.setZone(transit.place.zone);
  const inputVal = local.toFormat("yyyy-LL-dd'T'HH:mm");

  return (
    <div className="timebar">
      <div className="tb-moment">
        <span className="eyebrow">{transit.live ? 'Transits · live' : 'Transits'}</span>
        <input
          type="datetime-local"
          className="tb-input"
          value={inputVal}
          onChange={(e) => {
            const d = DateTime.fromISO(e.target.value, { zone: transit.place.zone });
            if (d.isValid) { setPlaying(false); setTransit({ live: false, utcISO: d.toUTC().toISO()! }); }
          }}
        />
        <span className="mono dim tb-zone">{local.toFormat('ZZZZ')}</span>
        <button className="link-btn tb-place" onClick={() => setPlaceOpen((o) => !o)} title="Change transit location">{transit.place.name.split(',').slice(0, 2).join(',')}</button>
      </div>
      <div className="tb-controls">
        <button className="icon-btn" onClick={() => { setPlaying(false); go(-1); }} aria-label="Step back">‹</button>
        <button className={'icon-btn play' + (playing ? ' on' : '')} onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
        <button className="icon-btn" onClick={() => { setPlaying(false); go(1); }} aria-label="Step forward">›</button>
        <select value={step} onChange={(e) => setStep(e.target.value as StepUnit)} aria-label="Step size">
          {UNITS.map((u) => <option key={u} value={u}>1 {u}</option>)}
        </select>
        <button className={'btn ghost sm' + (transit.live ? ' on' : '')} onClick={() => { setPlaying(false); setTransit({ live: true }); }}>Now</button>
      </div>
      {placeOpen && (
        <div className="tb-place-pop framed">
          <span className="eyebrow">Transit location</span>
          <PlaceSearch autoFocus value={transit.place} onPick={(p) => { setHome(p); setPlaceOpen(false); }} />
        </div>
      )}
    </div>
  );
}
