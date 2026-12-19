import { useEffect, useRef, useState } from 'react';
import { loadCities, searchCities, cityToPlace, cityLabel, type City } from '../astro/places';
import type { Place } from '../astro/types';
import { fmtDms } from '../astro/zodiac';

export function PlaceSearch({ value, onPick, autoFocus }: { value: Place | null; onPick: (p: Place) => void; autoFocus?: boolean }) {
  const [list, setList] = useState<City[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadCities().then(setList, (e) => setErr(String(e.message ?? e))); }, []);
  const results = list && q.trim().length >= 2 ? searchCities(list, q) : [];

  const pick = (c: City) => { onPick(cityToPlace(c)); setQ(''); setOpen(false); };

  return (
    <div className="place-search">
      <input
        ref={inputRef}
        autoFocus={autoFocus}
        value={q}
        placeholder={value ? value.name : 'Search a city…'}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!results.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
          if (e.key === 'Enter') { e.preventDefault(); pick(results[hi]); }
        }}
      />
      {!list && !err && <span className="hint">loading 135,000 places…</span>}
      {err && <span className="hint warn">{err}</span>}
      {open && results.length > 0 && (
        <ul className="place-results">
          {results.map((c, i) => (
            <li key={`${c.name}${c.lat}${c.lon}`} className={i === hi ? 'hi' : ''} onMouseDown={() => pick(c)} onMouseEnter={() => setHi(i)}>
              <span>{cityLabel(c)}</span>
              <span className="mono dim">{fmtDms(c.lat)} · {fmtDms(c.lon, 'E', 'W')}</span>
            </li>
          ))}
        </ul>
      )}
      {value && <div className="place-current mono dim">{fmtDms(value.lat)} · {fmtDms(value.lon, 'E', 'W')} · {value.zone}</div>}
    </div>
  );
}
